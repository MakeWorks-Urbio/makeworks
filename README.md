# makeworks.cz

Web značky MakeWorks. Devět písmen MAKEWORKS jako devět funkčních 3D strojů, CS / EN / DE.

- `npm start` sestaví web a spustí ho na http://localhost:8090
- `npm test` sestaví web a ověří překlady, odkazy a soubory
- `npm run build` vytvoří složku `dist/`, kterou stačí nahrát na hosting

## Kde co je

- `src/content.mjs` – všechny texty, kontakty a projekty. Nový web: záznam v `projects.webs`, popis v `desc` pro každý jazyk a obrázek 1440 × 900 v `src/img/work/`. Novému projektu přidejte v `src/styles.css` i šířku (`.w0`–`.w5`). Nová aplikace: záznam v `projects.apps`, název a popis v `app` a obrázek tamtéž.
- `src/js/letters.js` – jednotlivé stroje (písmena)
- `src/js/main.js` – scéna, scroll a přechody
- `build.mjs` – šablona stránky
