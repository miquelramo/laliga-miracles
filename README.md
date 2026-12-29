# El 13è més car va acabar 3r

**▶ Obre la visualització: <https://miquelramo.github.io/laliga-miracles/>**

El Girona i els altres miracles de LaLiga: una història interactiva sobre 14 temporades de Primera divisió masculina, de 2012-13 a 2025-26. Comença amb el Girona
2023-24, que va acabar tercer amb la tretzena plantilla més valuosa, i pregunta si allò va ser un miracle. Al final hi ha un
explorador lliure amb els 280 equips i temporades.

Pràctica final de l'assignatura de Visualització de dades (UOC).

## Com s'obre en local

No cal instal·lar res ni tenir connexió.

- **Directament:** descarrega el repositori i fes doble clic a `index.html`.
- **Amb un servidor local:** des de la carpeta del repositori, executa `python -m http.server 8000` i obre
  <http://localhost:8000>.

## Què hi ha

| Carpeta o fitxer | Contingut |
|---|---|
| `index.html` | La pàgina, amb tots els textos |
| `css/estils.css` | L'aspecte |
| `js/escenes/` | Un fitxer per a cada escena de la història |
| `js/explorador.js`, `js/estat.js` | L'explorador final i el seu estat a l'adreça |
| `js/escenari.js`, `js/scroll.js`, `js/prediccio.js`, `js/simulacio.js` | El motor de la història |
| `js/dades.js` | Les dades que llegeix la pàgina (generat) |
| `js/vendor/` | D3 7.9.0, amb la seva llicència |
| `dades/` | Les mateixes dades en CSV i el diccionari de variables |
| `scripts/` | El procés que va de les fonts originals a les dades del web |
| `tests/` | Tests de les xifres i del codi |

## Tornar a generar les dades

Cal Python 3.11 o posterior, i `pip install pandas numpy pytest`. La descàrrega és gran i pot trigar.

```
python scripts/download.py
python scripts/partits.py
python scripts/enriquir.py
python scripts/equip_temporada.py
python scripts/diccionari.py
python scripts/genera_web.py
```

Els originals queden a `data/`, que no es publica. Les fonts es van actualitzant: si les descarregues més tard, alguna xifra pot
canviar una mica.

## Tests

```
node --test "tests/*.test.js"
python -m pytest tests
```

Cal Node 22 o posterior. Els tests de Python necessiten haver generat abans les dades; si no hi són, se salten.

## Fonts i condicions d'ús

- **Resultats i quotes:** [football-data.co.uk](https://www.football-data.co.uk/). El lloc es reserva tots els drets, permet l'ús
  personal i no comercial, i no aclareix si les dades es poden redistribuir. Per això aquí no es publiquen ni els fitxers originals ni les quotes, només els resultats i les probabilitats calculades.
- **Valor de mercat:** [Transfermarkt Datasets](https://github.com/dcaribou/transfermarkt-datasets), amb dades fins al juliol
  de 2026. Només es publica el valor total de cada plantilla, no el de cada jugador.
- **Llibreria:** [D3](https://d3js.org/), llicència ISC.

## Llicència

El codi és [MIT](LICENSE). La llicència **no** cobreix les dades de `dades/` i `js/dades.js`, que depenen de les condicions de les
fonts originals.

## Límits

- El valor de mercat és una estimació dels jugadors que van jugar, no el pressupost del club.
- Falta el valor de l'Atlètic de Madrid i del Vila-real de la temporada 2014-15.
- Les dades mostren relacions, no causes.
- Només hi ha futbol masculí: no vam trobar dades equivalents de la Liga F.

## Ús d'intel·ligència artificial

El web s'ha fet amb l'ajuda de Claude Code (Anthropic): disseny, textos, codi i tests.
