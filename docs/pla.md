# Pràctica final LaLiga · Part I — Pla d'implementació

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir el conjunt de dades combinat de LaLiga (partits + equip-temporada), el seu diccionari de variables i el PDF de la Part I.

**Architecture:** Scripts Python petits a `scripts/`, un per etapa: descàrrega → partits (football-data) → enriquiment (Transfermarkt) → agregat equip-temporada → diccionari → PDF. Cada etapa llegeix fitxers de `data/` i n'escriu de nous, de manera que es poden tornar a executar per separat. Lògica en funcions pures provades amb pytest sobre fixtures petites.

**Tech Stack:** Python 3.13, pandas, pytest, reportlab (fonts Segoe UI de Windows).

**Spec:** `docs/disseny.md`

## Global Constraints

- Període: temporades 2012-13 a 2025-26, Primera divisió (`SP1` a football-data, `ES1` a Transfermarkt).
- Mida objectiu: centenes o pocs milers de registres; unes poques desenes de variables per taula.
- Noms de columnes i textos en català; temporades en format `2012-13`.
- Fitxers descarregats a `data/raw/<font>/`, cadascun a la seva carpeta; scripts sempre fora de `data/`. Executar Python amb `-P`.
- Probabilitats implícites: `1/quota` normalitzades perquè sumin 1 (sense marge). Quotes de referència: mitjana del mercat (`AvgH/AvgD/AvgA`), amb `B365H/D/A` com a reserva si falten.
- Punts: 3 per victòria, 1 per empat.

## Review Focus

- Partits sense quotes (`AvgH` buit en temporades antigues): s'ha de fer servir la quota de reserva, i si tampoc n'hi ha, deixar probabilitats a NaN sense trencar l'script.
- Equips que pugen i baixen: cada temporada ha de tenir exactament 20 equips i 380 partits; un equip pot no aparèixer algunes temporades.
- Noms d'equip sense equivalència a la taula de correspondències: l'script ha de fallar amb la llista de noms pendents, no unir malament en silenci.
- Partits sense públic a Transfermarkt (temporada 2020-21 a porta tancada, o valors buits): `public` NaN o 0 sense que l'ocupació doni infinit.
- Dates que no coincideixen exactament entre fonts (partits ajornats, fus horari): l'enllaç es fa per temporada + equip local + equip visitant, no per data.

---

### Task 1: Descàrrega de les dades originals

**Files:**
- Create: `scripts/download.py`
- Test: `tests/test_download.py`

**Interfaces:**
- Produces: `data/raw/football_data/SP1_<YYZZ>.csv` (14 fitxers, p. ex. `SP1_1213.csv`), `data/raw/transfermarkt/*.csv` (com a mínim `games.csv`, `clubs.csv`, `appearances.csv`, `player_valuations.csv`, `competitions.csv`).
- `season_codes(first: int = 2012, last: int = 2025) -> list[str]` → `["1213", ..., "2526"]`.

- [ ] **Step 1: Test** `test_season_codes`: `season_codes()[0] == "1213"`, `[-1] == "2526"`, `len == 14`.
- [ ] **Step 2:** `pytest tests/test_download.py -v` → FAIL (no definit).
- [ ] **Step 3: Implementar** `season_codes` i `main()`: football-data a `https://www.football-data.co.uk/mmz4281/<codi>/SP1.csv` (amb User-Agent de navegador); Transfermarkt del zip `https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/transfermarkt-datasets.zip`, extret a `data/raw/transfermarkt/` (descomprimir els `.csv.gz` si cal).
- [ ] **Step 4:** `pytest` → PASS; executar `python -P scripts/download.py` i comprovar 14 CSV de football-data amb 380 files cadascun i els 5 CSV de Transfermarkt.

### Task 2: Taula de partits (football-data)

**Files:**
- Create: `scripts/partits.py`
- Test: `tests/test_partits.py`

**Interfaces:**
- Produces: `implied_probs(h: float, d: float, a: float) -> tuple[float, float, float]` (normalitzades, NaN si alguna quota falta); `surprise(p_result: float) -> float` = `-log2(p_result)`; `build_partits(raw_dir: Path) -> DataFrame` amb columnes: `temporada, data, local, visitant, gols_local, gols_visitant, resultat (L/E/V), gols_local_mitja, gols_visitant_mitja, xuts_local, xuts_visitant, xuts_porta_local, xuts_porta_visitant, faltes_local, faltes_visitant, corners_local, corners_visitant, grogues_local, grogues_visitant, vermelles_local, vermelles_visitant, quota_local, quota_empat, quota_visitant, prob_local, prob_empat, prob_visitant, prob_resultat, sorpresa, favorit (local/visitant/cap), guanya_favorit (bool)`. Escriu `data/partits_base.csv`.

- [ ] **Step 1: Tests**: `implied_probs(2.0, 4.0, 4.0)` == `(0.5, 0.25, 0.25)` (abs 1e-9); suma sempre 1; `implied_probs(nan, 3, 3)` → tots NaN; `surprise(0.5) == 1.0`; `build_partits` sobre fixture `tests/fixtures/SP1_mini.csv` (3 partits, un sense `AvgH` però amb `B365H`) dona 3 files, `resultat` correcte i probabilitats de reserva no NaN.
- [ ] **Step 2:** `pytest tests/test_partits.py -v` → FAIL.
- [ ] **Step 3: Implementar** a `scripts/partits.py` (`favorit` = equip amb prob més alta si supera l'altre en ≥0,05; si no, `cap`).
- [ ] **Step 4:** `pytest` → PASS; executar script → `partits_base.csv` amb 5.320 files i 14 temporades × 20 equips.

### Task 3: Enriquiment amb Transfermarkt per partit

**Files:**
- Create: `scripts/enriquir.py`, `data/equivalencies_equips.csv` (columnes `football_data, transfermarkt_club_id, nom`)
- Test: `tests/test_enriquir.py`

**Interfaces:**
- Consumes: `data/partits_base.csv`; `games.csv`, `clubs.csv` de Transfermarkt.
- Produces: `missing_mappings(names: set[str], mapping: DataFrame) -> list[str]`; `occupancy(public: float, seats: float) -> float` (NaN si `seats` ≤ 0 o NaN, retallat a 1,0); `data/partits.csv` = partits_base + `estadi, public, aforament, ocupacio, entrenador_local, entrenador_visitant, formacio_local, formacio_visitant, arbitre`.

- [ ] **Step 1: Tests**: `missing_mappings({"Espanol","Nou"}, map_amb_Espanol) == ["Nou"]`; `occupancy(30000, 40000) == 0.75`; `occupancy(5000, 0)` és NaN; `occupancy(45000, 40000) == 1.0`.
- [ ] **Step 2:** pytest → FAIL.
- [ ] **Step 3: Implementar**: omplir l'equivalència manualment (tots els equips de `SP1` 2012-26); l'script s'atura amb `SystemExit` llistant `missing_mappings` si n'hi ha; enllaç per `temporada + club local + club visitant` (temporada de Transfermarkt `season` 2012 → `2012-13`).
- [ ] **Step 4:** pytest → PASS; executar → ≥99 % de partits enllaçats; imprimir els no enllaçats.

### Task 4: Taula equip-temporada (valor de plantilla vs rendiment)

**Files:**
- Create: `scripts/equip_temporada.py`
- Test: `tests/test_equip_temporada.py`

**Interfaces:**
- Consumes: `data/partits.csv`, `appearances.csv`, `player_valuations.csv`, equivalències.
- Produces: `squad_value(appearances, valuations, club_id, season_start: date) -> float` (suma, per a cada jugador amb ≥1 aparició amb el club a la temporada, de l'última valoració anterior a l'inici de temporada, 1 de juliol); `data/equip_temporada.csv` amb `temporada, equip, valor_plantilla_meur, rang_valor, punts, posicio, victories, empats, derrotes, gols_favor, gols_contra, punts_esperats, diferencia_punts, public_mitja, ocupacio_mitja, punts_casa, punts_fora`. `punts_esperats` = suma de `3·p_guanyar + 1·p_empat` de cada partit.

- [ ] **Step 1: Tests**: `squad_value` amb fixture (2 jugadors, valoracions abans i després de l'1 de juliol) agafa només les anteriors; per a una temporada sintètica de 2 equips, `punts` i `punts_esperats` calculats a mà coincideixen; `posicio` ordena per punts, diferència de gols i gols a favor.
- [ ] **Step 2:** pytest → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4:** pytest → PASS; executar → 280 files (14 × 20); sanity check: el campió de cada temporada té `posicio == 1` (comparar amb campions coneguts: Barça/Madrid/Atlético).

### Task 5: Diccionari de variables

**Files:**
- Create: `scripts/diccionari.py`, sortida `data/diccionari_variables.csv` (`taula, variable, descripcio, tipus (quantitativa/categòrica/temporal/booleana), rol (fet/dimensió), origen (football-data/Transfermarkt/calculada)`)
- Test: `tests/test_diccionari.py`

- [ ] **Step 1: Test**: cada columna de `partits.csv` i `equip_temporada.csv` apareix al diccionari, i cap variable del diccionari falta a les taules.
- [ ] **Step 2:** pytest → FAIL. **Step 3:** escriure el diccionari (descripcions en català). **Step 4:** pytest → PASS.

### Task 6: PDF de la Part I

**Files:**
- Create: `scripts/pdf_part1.py`, sortida `Part1_seleccio_dades.pdf`

- [ ] **Step 1:** Redactar els 5 apartats amb xifres reals de les taules (registres, variables, temporades, % partits on guanya el favorit, etc.), en primera persona i to natural; apartat 5 amb les preguntes A i B i el diccionari en taula; gènere com a limitació a l'apartat 2.
- [ ] **Step 2:** Generar el PDF i renderitzar-ne les pàgines a imatge per revisar que no hi hagi glifs trencats, taules tallades ni etiquetes òrfenes.
