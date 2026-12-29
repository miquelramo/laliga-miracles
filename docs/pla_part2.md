# Pràctica final LaLiga · Part II — Pla d'implementació

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir el web de la història guiada, amb explorador final, i els documents que l'acompanyen.

**Architecture:** Un generador Python converteix les taules de la Part I en un sol fitxer `dades.js`. El web és HTML, CSS i JavaScript
clàssic amb D3 v7 inclòs, sense compilació ni `fetch`, de manera que també s'obre amb doble clic. Cada escena és un objecte amb la
mateixa interfície; un controlador de scroll activa l'escena visible.

**Tech Stack:** Python 3.13, pandas, numpy, pytest; D3 v7; `node --test` (Node 24) per a la lògica JS; reportlab per als PDF.

**Spec:** `docs/disseny_part2.md`

## Global Constraints

- Tot el que es publica viu a `web/`; ha de funcionar servint només aquesta carpeta i sense cap petició externa.
- Text en català. «Valor de mercat de la plantilla», mai «diners» ni «pressupost» com a sinònim.
- No es publiquen quotes, fitxers originals ni valors per jugador.
- «Superar l'expectativa» = diferència ≥ 10 punts (21 casos). «Miracle» = això i `rang_valor` ≥ 7 (8 casos).
- Simulació de referència: 4.000 repeticions, llavor 1. El botó és il·lustratiu i ho diu.
- WCAG 2.2 AA; 320 px; zoom 200 %; `prefers-reduced-motion`. Sense escuts.
- Cap frase causal: els límits de l'apartat 7 del disseny s'han de dir a la pàgina.
- Git: no es fa cap commit ni push sense que l'usuari ho demani; cada tasca acaba amb els tests en verd.

## Review Focus

- Club sense valor de plantilla (Atlètic i Vila-real 2014-15): no surt a la dispersió, però l'explorador l'obre i diu que falta el valor. → Tasca 5
- Adreça amb club o temporada inexistents, o un club que aquell any no era a Primera: torna a l'estat inicial amb un avís, sense error. → Tasca 5
- Scroll ràpid o recàrrega a mitja pàgina: el gràfic correspon a l'escena visible, sense transicions encavalcades. → Tasca 2
- Partits sense públic i partits sense favorit: no compten a la xifra del favorit ni surten com a zero. → Tasca 1
- Canvi de mida o gir del mòbil: el gràfic es redibuixa sense perdre l'escena ni la predicció. → Tasca 2

---

### Task 1: Dades del web

**Files:** Create `web/scripts/genera_web.py`, `web/tests/test_genera_web.py`, `web/js/dades.js` (generat), `web/dades/partits.csv`, `web/dades/equip_temporada.csv`, `web/dades/diccionari_variables.csv`

**Interfaces — Produces:** `window.DADES = {equips, partits, temporades, referencia}`
- `equips[]`: `{t, equip, valor|null, rang|null, punts, pos, esperats, dif}`
- `partits[]`: `{t, data, local, visitant, gl, gv, res, pl, pe, pv, sorpresa}`, probabilitats amb 3 decimals
- `temporades[]`: `{t, casa, fora, bretxa, favorit}`
- `referencia`: `{correlacio, campio_mes_car, favorit_global, trams_favorit[], prob_girona, prob_algun, banda[], any_seguent[], superen, miracles}`
- Python: `simula(partits, n=4000, llavor=1) -> dict`; `referencia(partits, equips) -> dict`; `any_seguent(equips) -> DataFrame`

- [ ] **Step 1: Tests** amb les taules reals:
  - `correlacio == approx(0.75, abs=.005)`; `campio_mes_car == 6`; `favorit_global == approx(.564, abs=.0005)`
  - Girona 2023-24: valor 123.5, rang 13, punts 81, esperats 59.9, dif 21.1, pos 3
  - `superen == 21`; `miracles == 8`; `len(any_seguent) == 19` i tots amb menys punts
  - mitjanes any següent: 72.5→59.0 i 59.5→58.8 (abs .05)
  - `prob_girona < .01`; `prob_algun == approx(.48, abs=.03)`; `simula` dues vegades dona el mateix
  - bretxa 7.1 / 4.5 / 7.5 per a 2012-13, 2020-21 i 2025-26; la diferència casa–fora mínima és la 2020-21
  - màxima sorpresa: FC Barcelona–Alavés, 2016-09-10, 1-2
  - `len(partits) == 5320`; cap columna publicada comença per `quota`; `trams_favorit` suma 4.800 partits
- [ ] **Step 2:** `pytest web/tests -v` → FAIL (mòdul inexistent).
- [ ] **Step 3:** Implementar. Trams del favorit: només partits amb favorit, talls .4/.5/.6/.7/.8. `NaN` → `null`.
- [ ] **Step 4:** `pytest web/tests -v` → PASS; `web/js/dades.js` per sota d'1 MB.

### Task 2: Esquelet, scroll i prediccions

**Direcció visual i textos:** `docs/textos_part2.md` (apartat A obligatori; textos de l'apartat B literals).

**Files:** Create `web/index.html`, `web/css/estils.css`, `web/js/{escenari,scroll,prediccio,main}.js`, `web/js/vendor/d3.v7.min.js`, `web/tests/prediccio.test.js`

**Interfaces — Produces:**
- `Escenes.registra(id, {dibuixa(ctx), actualitza(ctx, pas), taula(), resum()})`, amb `ctx = {arrel, amplada, alcada, animat, marcador(xifres)}`;
  `arrel` és el `div` del gràfic (SVG o canvas), `xifres` = 4 × `{etiqueta, valor, destacat}`, `taula()` → `{capcalera, files}`
- Cada escena té el seu panell fix; les transicions són entre els passos d'una escena. En finestres baixes, el controlador crea un `ctx`
  per pas i crida `dibuixa` + `actualitza` amb `animat: false`: les escenes no saben en quin mode són.
- Escena sense registrar: el panell queda amagat i el text es llegeix igual.
- `Scroll.inicia(callback(id, pas))`
- `Prediccio.avalua(resposta, real) -> {encert: bool, diferencia: number}`; `Prediccio.munta(element, {pregunta, min, max, unitat, real, explicacio})`

- [ ] **Step 1: Tests**: `avalua(6,6)` → encert, 0; `avalua(10,6)` → no encert, 4; `avalua(3,6)` → no encert, -3.
- [ ] **Step 2:** `node --test "web/tests/*.test.js"` → FAIL.
- [ ] **Step 3:** Implementar l'esquelet amb els textos de les nou escenes i la direcció visual que triï l'usuari. `IntersectionObserver`; abans de cada canvi s'interrompen les transicions pendents. `ResizeObserver` torna a dibuixar l'escena activa.
- [ ] **Step 4:** Tests en verd. Al navegador: recarregar a l'escena 5 mostra l'escena 5; canviar de 1280 a 320 px conserva escena i predicció.

### Task 3: Escenes 1 a 4

**Files:** Create `web/js/escenes/{girona,plantilla,favorit,sorpreses}.js`

**Interfaces — Consumes:** `DADES`, `Escenes.registra`, `Prediccio.munta`

- [ ] **Step 1:** `girona`: dues línies acumulades de 38 partits; final 81 i 59,9; detall per partit amb ratolí, tacte i fletxes.
- [ ] **Step 2:** `plantilla`: X logarítmica; pas 1 = 20 equips de la 2023-24, pas 2 = 278; nota visible del que mesura el valor; predicció amb resposta 6.
- [ ] **Step 3:** `favorit`: barres dels trams amb la probabilitat esperada marcada; línia per temporada; predicció amb resposta 56,4 %.
- [ ] **Step 4:** `sorpreses`: 5.320 punts en canvas; les 10 més altes en una llista HTML; cercador de club.
- [ ] **Step 5:** Al navegador, cada xifra visible coincideix amb `DADES.referencia` i la consola no té errors.

### Task 4: Escenes 5 a 7

**Files:** Create `web/js/simulacio.js`, `web/js/escenes/{canvis,miracles,seguent}.js`, `web/tests/simulacio.test.js`

**Interfaces — Produces:** `Simulacio.temporades(partits, aleatori) -> [{t, equip, dif}]` (280 elements; `aleatori` és una funció com `Math.random`)

- [ ] **Step 1: Tests**: 280 elements; amb un `aleatori` constant 0 tots els locals guanyen; la suma de punts de cada partit és 2 o 3; mateixa seqüència → mateix resultat.
- [ ] **Step 2:** `node --test "web/tests/*.test.js"` → FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5:** `canvis`: bretxa i casa/fora en dos gràfics amb el mateix eix de temps; el text diu que la pandèmia va canviar més coses.
- [ ] **Step 6:** `miracles`: distribució real, una mostra simulada i la banda de referència; predicció amb resposta 48 %; botó «Simula 14 temporades més» amb l'avís que és una mostra.
- [ ] **Step 7:** `seguent`: pendents de punts i d'esperats dels 19 casos; els 8 miracles diferenciats també per forma; text sobre la regressió a la mitjana.

### Task 5: Explorador

**Files:** Create `web/js/explorador.js`, `web/js/estat.js`, `web/tests/estat.test.js`

**Interfaces — Produces:** `Estat.llegeix(hash, equips) -> {t, equip, avis}`; `Estat.escriu({t, equip}) -> string`

- [ ] **Step 1: Tests**: hash buit → RCD Espanyol 2019-20 sense avís; anada i tornada amb «Atlètic de Madrid»; club inexistent, temporada inexistent i Girona 2019-20 → estat inicial amb avís.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5:** Selectors, dispersió clicable, trajectòria i taula de 38 partits ordenable per data o sorpresa amb `aria-sort`. Atlètic 2014-15 s'obre i diu «Sense valor de plantilla».

### Task 6: Verificació completa

- [ ] **Step 1:** Servir només `web/` i recórrer-la a 1280, 375 i 320 px, i amb zoom del 200 %.
- [ ] **Step 2:** Recorregut sencer amb teclat; focus visible i mai tapat.
- [ ] **Step 3:** Amb moviment reduït, cap transició. Consola neta. Cap petició externa.
- [ ] **Step 4:** Obrir `index.html` amb doble clic funciona.
- [ ] **Step 5:** Comparar cada xifra del text amb la taula de l'apartat 7 del disseny. Skill `test-engineer` i revisió final independent.

### Task 7: Repositori i documents

**Files:** Create `web/{README.md,LICENSE,.gitignore,.nojekyll}`, `web/scripts/` (còpia del procés de la Part I), `docs/{guio_video,declaracio_ia}.{md,pdf}`

- [ ] **Step 1:** README: què és, com s'obre, com es regeneren les dades, fonts i condicions, MIT només per al codi. `.gitignore` exclou `data/`.
- [ ] **Step 2:** Guió de 5 minuts, 650-750 paraules: procés 20 %, demostració 20 %, dades 10 %, preguntes 20 %, interactivitat i accessibilitat 15 %, reflexió 10 %.
- [ ] **Step 3:** Declaració: eina i models del registre, prompts literals de les dues parts, resum de respostes i «[A completar per en Miquel]» a la revisió.
- [ ] **Step 4:** PDF dels dos documents, revisats visualment.
- [ ] **Step 5:** Instruccions per publicar-ho a GitHub Pages des del compte de l'usuari.
