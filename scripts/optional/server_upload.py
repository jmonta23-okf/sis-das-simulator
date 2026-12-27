#!/usr/bin/env python3
"""
╔══════════════════════════════════════════════════════════════════════════╗
║  SERVIDOR DE RECEPCIÓ JSON — TEACHER DASHBOARD (eina opcional)          ║
║  NOMÉS PER A PROVES LOCALS. NO USAR EN XARXES OBERTES NI PRODUCCIÓ.     ║
║                                                                          ║
║  - Escolta només a 127.0.0.1 (loopback), no a 0.0.0.0.                  ║
║  - CORS restringit a l'origen del simulador (localhost/127.0.0.1:8085). ║
║  - Límit de payload: 2 MB.                                              ║
║  - No hi ha autenticació: qualsevol procés local pot enviar JSON.       ║
║                                                                          ║
║  Ús: python3 server_upload.py [--port 9090]                             ║
║  L'alumne envia: POST a http://127.0.0.1:9090/upload  (body JSON)        ║
║  El professor veu la llista: GET a http://127.0.0.1:9090/               ║
║  Els fitxers rebuts es desen a: json_rebuts/                            ║
║                                                                          ║
║  Opt-in per a aula (NOMÉS XARXA LOCAL DE CLASSE, sota el teu risc):      ║
║      python3 server_upload.py --host 0.0.0.0 --allow-origin http://IP:8085
╚══════════════════════════════════════════════════════════════════════════╝
"""

import datetime
import http.server
import json
import os
import sys
from urllib.parse import unquote

CARPETA = "json_rebuts"
PORT = 9090
HOST = "127.0.0.1"
MAX_PAYLOAD_BYTES = 2 * 1024 * 1024  # 2 MB
# Orígens permesos: el simulador servit en local (vite preview / dev)
ALLOWED_ORIGINS = {
    "http://localhost:8085",
    "http://127.0.0.1:8085",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}
LOOPBACK = {"127.0.0.1", "localhost", "::1"}


class TeacherUploadHandler(http.server.BaseHTTPRequestHandler):
    """Rep JSONs d'alumnes i els guarda a disc (només local)."""

    # ─── CORS restringit ───
    def _cors_origin(self) -> str | None:
        origin = self.headers.get("Origin")
        if origin in ALLOWED_ORIGINS:
            return origin
        return None

    def _send_cors_headers(self) -> None:
        origin = self._cors_origin()
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        """CORS preflight."""
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def _json_error(self, code: int, missatge: str) -> None:
        body = json.dumps({"status": "error", "error": missatge}, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self._send_cors_headers()
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        """Rep un JSON d'alumne i el guarda."""
        if self.path != "/upload":
            self._json_error(404, "Només /upload accepta POST")
            return

        # Límit de mida abans de llegir el cos
        try:
            llarg = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            self._json_error(400, "Content-Length invàlid")
            return

        if llarg <= 0:
            self._json_error(400, "Body buit")
            return
        if llarg > MAX_PAYLOAD_BYTES:
            self._json_error(413, f"Payload massa gran (màxim {MAX_PAYLOAD_BYTES} bytes)")
            return

        try:
            body = self.rfile.read(llarg)
            dades = json.loads(body.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            self._json_error(400, f"JSON invàlid: {e}")
            return

        if not isinstance(dades, dict):
            self._json_error(400, "El JSON ha de ser un objecte")
            return
        # Identitat: format v1 usa studentId (codi/àlies); el llegat usa alumne
        ident = str(dades.get("alumne") or dades.get("studentId") or "").strip()
        if not ident:
            self._json_error(400, "Falta camp 'studentId' o 'alumne'")
            return

        # Nom de fitxer segur: només caràcters segurs, sense traversal
        nom = "".join(c if c.isalnum() or c in "-_." else "_" for c in ident)[:80]
        nom = nom.strip("._") or "alumne"
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"{nom}_{timestamp}.json"

        try:
            os.makedirs(CARPETA, exist_ok=True)
            ruta = os.path.join(CARPETA, filename)
            with open(ruta, "w", encoding="utf-8") as f:
                json.dump(dades, f, ensure_ascii=False, indent=2)

            print(f"✅ Rebut: {filename} ({len(body)} bytes)")
            resposta = json.dumps({"status": "ok", "filename": filename}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(resposta)))
            self.end_headers()
            self.wfile.write(resposta)
        except Exception as e:  # noqa: BLE001
            self._json_error(500, f"Error en desar: {e}")

    def _serve_fitxer(self, raw_name: str) -> None:
        """Retorna el contingut d'un JSON rebut (només noms simples dins json_rebuts/)."""
        nom = unquote(raw_name)
        if not nom or "/" in nom or "\\" in nom or ".." in nom or not nom.endswith(".json"):
            self._json_error(400, "Nom de fitxer no vàlid")
            return
        ruta = os.path.join(CARPETA, nom)
        if not os.path.isfile(ruta):
            self._json_error(404, "Fitxer no trobat")
            return
        try:
            with open(ruta, "rb") as f:
                contingut = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(contingut)))
            self.end_headers()
            self.wfile.write(contingut)
        except OSError as e:  # noqa: BLE001
            self._json_error(500, f"No s'ha pogut llegir: {e}")

    def do_GET(self):
        """Retorna la llista de fitxers rebuts o el contingut d'un fitxer (/fitxer/<nom>)."""
        origin = self.headers.get("Origin")
        if origin and origin not in ALLOWED_ORIGINS:
            self._json_error(403, "Origen no permès")
            return

        if self.path.startswith("/fitxer/"):
            self._serve_fitxer(self.path[len("/fitxer/"):])
            return

        try:
            os.makedirs(CARPETA, exist_ok=True)
            fitxers = sorted(os.listdir(CARPETA), reverse=True)
            body = json.dumps(fitxers).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self._send_cors_headers()
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except Exception as e:  # noqa: BLE001
            self._json_error(500, str(e))

    def log_message(self, format, *args):  # noqa: A002 (signatura de la classe base)
        """Silencia logs excepte errors i POST."""
        if "400" in str(args) or "500" in str(args) or "POST" in str(args):
            print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] {args[0]}")


def _parse_args():
    global PORT, HOST
    args = sys.argv[1:]
    for flag, target in (("--port", "port"), ("--host", "host")):
        if flag in args:
            idx = args.index(flag)
            if idx + 1 < len(args):
                if target == "port":
                    PORT = int(args[idx + 1])
                else:
                    HOST = args[idx + 1]
    # Orígens addicionals opt-in: --allow-origin http://192.168.1.50:8085
    i = 0
    while i < len(args):
        if args[i] == "--allow-origin" and i + 1 < len(args):
            ALLOWED_ORIGINS.add(args[i + 1].rstrip("/"))
            i += 2
        else:
            i += 1


def main():
    _parse_args()

    server = http.server.HTTPServer((HOST, PORT), TeacherUploadHandler)
    exposat = HOST not in LOOPBACK

    print(f"""
╔═══════════════════════════════════════════════╗
║  📡 TEACHER DASHBOARD — SERVIDOR DE RECEPCIÓ  ║
║  ⚠️  NOMÉS LOCAL — NO EXPOSAR A XARXA OBERTA   ║
╠═══════════════════════════════════════════════╣
║  Escoltant a:    http://{HOST}:{PORT}
║  Orígens CORS:   {', '.join(sorted(ALLOWED_ORIGINS))}
║  Límit payload:  {MAX_PAYLOAD_BYTES // (1024 * 1024)} MB
║  📤 POST /upload        (alumnes envien JSON) ║
║  📋 GET  /              (llista de fitxers)   ║
║  📥 GET  /fitxer/<nom>  (contingut d'un JSON) ║
║  Fitxers rebuts a: {CARPETA}/                 ║
║  Ctrl+C per aturar                            ║
╚═══════════════════════════════════════════════╝""")
    if exposat:
        print(f"⚠️  ATENCIÓ: bind a {HOST} (fora de loopback). Sense autenticació.")
        print("   Usa-ho només en una xarxa d'aula de confiança i amb --allow-origin restringit.\n")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print(f"\n🛑 Servidor aturat. {CARPETA}/ conté els fitxers rebuts.")
        server.server_close()


if __name__ == "__main__":
    main()
