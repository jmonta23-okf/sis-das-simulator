# AGENTS.md — SIS-DAS Simulator (Hospital Blanxart)

Instruccions compactes per a qualsevol agent (humà o IA) que treballi en aquest repositori.

## Entorn

- **Node:** Linux del contenidor, `export PATH=/opt/hermes/tools/node-26.12.1-linux-arm64/bin:$PATH`
- **Requisit del projecte:** Node `>= 20.19` (recomanat `>= 22.12 LTS`).
- **Directori:** `vault/sis-das-simulator` (dins `/opt/data`; mai fer `git init` aquí: el repo propi és `jmonta23-okf/sis-das-simulator`).
- **Variables:** `VITE_TEACHER_PIN` (PIN del Teacher Dashboard; per defecte `1234`; bloqueig d'UX, no seguretat) i `VITE_DEV_MODE` (`false`). Es documenten aquí i al `README.md`; **no cal fitxer `.env.example`** i `.env*` és al `.gitignore`.

## Comandes

```bash
npm ci
npx tsc -b          # 0 errors obligatori
npm run lint        # 0 errors obligatori (no eslint-disable, no `as any` novos)
npm test            # Vitest: ha de quedar 100 % verd
npm run build       # dist/ + dist/sw.js autogenerat per sisDasServiceWorker()
npx vite preview --port 8085 --host 0.0.0.0
python3 scripts/optional/server_upload.py   # recepció local de JSONs docents (loopback)
```

## Definition of Done (DoD)

Una tasca està feta quan:

1. `npx tsc -b` → **0 errors**.
2. `npm run lint` → **0 errors** (sense afegir `eslint-disable` ni `any` implícits).
3. `npm test` → **100 % verd** (afegeix tests si canvies lògica pura).
4. `npm run build` → OK i `dist/` < 2 MB, amb `dist/sw.js` generat.
5. **Documentació alineada amb el codi real** (xifres, cites normatives, funcionalitats). Si una funcionalitat és simulada o parcial, s'hi ha de dir.
6. Català normatiu a la UI i als docs, amb les xifres reals del codi (no s'hi poden publicar recomptes inflats).

## Flux de treball

- Repositori oficial: <https://github.com/jmonta23-okf/sis-das-simulator> (branca `main`).
- Canvis en branca pròpia + PR amb descripció del què i el perquè; CI (`.github/workflows/ci.yml`) ha de passar (Node 22: `npm ci`, `tsc -b`, `lint`, `test`, `build`).
- **Mai** fer `git push` a remotes no autoritzades ni reescriure la remota de `/opt/data` sense ordre explícita.
- Issues per a bugs/idees; Discussions per a debat pedagògic.

## Política human-in-the-loop

- `[OIA-08]` — Tota decisió clínica o pedagògica (codis CIM-10-ES, criteris de purga, avaluació, textos docents) requereix **revisió humana** de Josep Montañà Piqué abans de fusionar.
- `[OIA-10]` — L'agent pot escriure codi i proposar canvis, però **no valida normativa pel seu compte**: cal contrastar amb fonts oficials (eciemaps, manuals CMBD-HA, butlletins) o marcar la proposta com a pendent.
- `[OIA-29]` — Les dades d'alumnes reals **no es pugen a eines d'IA externes**; els JSON del Teacher Dashboard són sensibles i es processen localment.
- `[OIA-03]` / `[OIA-37]` — Avis permanent de no pujar JSONs identificables a IA externa.
- `[OIA-09]` — Preferència offline-first: res que no sigui imprescindible no ha de dependre de la xarxa.

## Regles d'or del codi

- **No** `as any`, `@ts-ignore` ni `eslint-disable`. Si cal un tipus, es defineix.
- Mai `window.confirm` per a accions destructives: diàleg accessible amb confirmació explícita (vegeu `PanicRgpdButton`).
- Les escriptures a `settings` d'IndexedDB són `SettingValue` (`string | number | boolean | null`); per llegir-les com a text, `settingToText()`.
- L'exportació del portfolio és `PortfolioExportV1Schema` (zod) amb **anonimització per defecte**; qualsevol canvi de camps ha d'actualitzar schema + `LegacyStudentExportSchema` + tests.
- El Service Worker no és un fitxer manual: el genera `sisDasServiceWorker()` a `vite.config.ts` en `closeBundle`.
- Tipografies del sistema (sense Google Fonts) i manifest amb icones `any` i `maskable`.
- Tests que protegeixen la normativa: `src/data/__tests__/normativeIntegrity.test.ts` (0 mencions a cites errònies; presència de les vigents).

## Mapa ràpid

| Camí | Què hi ha |
|:-----|:----------|
| `src/App.tsx` | Shell, rutes per estat, sidebar, modals, gate docent |
| `src/modules/*` | Mòduls funcionals per MP (admissions, clinical-docs, coding, cmbd, billing, …) |
| `src/lib/` | `idValidators` (DNI/NIE/CIP), `exportSchema` (zod), `panicRgpd`, `teacherSession` |
| `src/shared/db/schema.ts` | Dexie `BlanxartDB` + tipus (incl. `SettingValue`, `settingToText`) |
| `src/shared/services/exportService.ts` | Generació del portfolio v1 |
| `src/modules/teacher/` | `TeacherLogin` (PIN), `TeacherUploader` (zod), `TeacherDashboard`, gràfics |
| `scripts/optional/server_upload.py` | Recepció local de JSON (loopback + límit 2 MB) |
| `docs/` | Documentació (vegeu índex al `README.md`) i `SESSION_LOG.md` |
| `NOTICE.md` | Art. 50 RIA, RGPD, art. 32 TRLPI |
