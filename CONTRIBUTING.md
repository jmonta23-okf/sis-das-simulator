# Guia per contribuir · SIS-DAS Simulator

Aquest projecte el fa servir professorat de Formació Professional. **No cal saber programar** per ajudar: un error de codificació detectat a classe és tan valuós com un pedaç de codi.

## Per a docents: com reportar un error de codificació o de normativa

1. Obre un **Issue** al repositori i tria la plantilla **«🧾 Error normatiu o de codi»**.
2. Indica:
   - el **codi o la regla** (p. ex. `K35.80`, `Z38`, `EDAT-004`, «Trap Case #4», «CMBD-007»);
   - **què és incorrecte** i **què hauria de ser**;
   - la **font oficial**: manual CIE-10-ES 6a edició (capítol i apartat), manual CMBD-HA, o la sortida de `cie10es_validator.py`.
3. Si tens dubtes de com omplir-lo, obre un issue amb la plantilla **«🐞 Error de funcionament»** i ho mirem junts.

> Els canvis de codis **sempre** es validen abans amb la taula oficial: `python3 cie10es_validator.py check <CODI>`.

## Per a desenvolupadors/res

```bash
git clone https://github.com/jmonta23-okf/sis-das-simulator.git
cd sis-das-simulator
npm ci            # dependències exactes del lockfile
npx tsc -b        # 0 errors
npm run lint      # 0 errors i 0 warnings
npm test          # Vitest
npm run build     # dist/ + dist/sw.js
npx vite preview --port 8085 --host 0.0.0.0
```

- Node: `>= 20.19` (recomanat `>= 22.12 LTS`).
- El CI (`.github/workflows/ci.yml`, Node 22) executa les cinc passes: `npm ci`, `tsc -b`, `lint`, `test`, `build`.
- Variables d'entorn: `VITE_TEACHER_PIN` (per defecte `1234`) i `VITE_DEV_MODE` (`false`) — vegeu el `README.md`.
- Normes: sense `as any`, sense `eslint-disable`, sense `window.confirm`; estat derivat amb `useMemo`; el Service Worker es genera sol al build.
- Abans d'afegir o canviar codis clínics: valida'ls amb el validador oficial.

### Validador CIE-10-ES (taules oficials 2026)

```bash
python3 cie10es_validator.py check K35.80 O82 Z52.000 0SG00AJ
python3 cie10es_validator.py search "apendicitis aguda"
```

Necessita `cie10es.db` (taules oficials). Si no el tens, descriu al PR quines comprovacions has fet amb la font oficial.

## Pull requests

1. Branca pròpia (`fix/...`, `docs/...`, `feat/...`), canvi focalitzat.
2. Descriu **què** i **per què**, i com ho has verificat (comandes i sortida).
3. Referències a l'issue relacionat.
4. No facis canvis de llicència ni de codis clínics sense revisió docent (vegeu `AGENTS.md`, política human-in-the-loop).

## Llicències

- Codi: **GNU GPL v3.0** (`LICENSE`).
- Continguts i documentació: **CC BY-SA 4.0** (`docs/LICENSE-CONTINGUT.md`).
- Declaració d'ús d'IA i RGPD: `NOTICE.md`.
