# Pràctica final · Part I — Disseny (aprovat 2026-11-17)

## Intenció
Triar i preparar un conjunt de dades de LaLiga (Primera divisió masculina) per a la pràctica final de
Visualització de dades, i redactar el PDF de la Part I amb els 5 apartats de l'enunciat. El conjunt ha de
servir per construir la visualització a la Part II. Motivació de l'estudiant: és aficionat al futbol (RCD Espanyol),
però el focus és la Lliga en general.

## Objectius (preguntes de la visualització)
L'estudiant vol cobrir els dos enfocaments:
- **A · Els diners compren punts?** Per equip i temporada: valor de mercat de la plantilla davant de punts,
  gols i posició. Quins clubs rendeixen per sobre o per sota del que valen?
- **B · Com de previsible és la Lliga?** Partit a partit: probabilitat esperada segons les apostes davant del
  resultat real, índex de sorpresa, evolució de la previsibilitat i del factor camp (i relació amb el públic).

## Enfocament triat (C: B enriquit amb A)
Considerats: A sol (≈260 files equip-temporada, just de mida), B sol (≈5.300 partits, una sola font),
C combinat. Triat **C** perquè combina dues fonts i crea indicadors nous (criteri d'originalitat) i respon A i B.

## Dades
- **Base**: football-data.co.uk, `SP1`, temporades 2012-13 a 2025-26 (≈5.320 partits): resultat, mitja part,
  xuts, xuts a porta, faltes, córners, targetes, quotes 1X2 i més/menys 2,5 gols.
- **Enriquiment**: Transfermarkt Datasets (dcaribou), competició `ES1`: públic, estadi, entrenadors, formacions
  per partit; valor de mercat per jugador al llarg del temps (dades fins a juliol de 2026).
- **Dos nivells de taula**: `partits` (una fila per partit) i `equip_temporada` (agregat, una fila per club i temporada,
  amb valor de plantilla, punts, posició, gols, rendiment esperat segons apostes).
- **Indicadors nous**: probabilitats implícites normalitzades (sense marge de la casa d'apostes), índex de sorpresa,
  diferència de valor de mercat entre equips, ocupació de l'estadi, punts esperats vs reals.

## Restriccions
- Mida: centenes o pocs milers de registres i unes poques desenes de variables (enunciat).
- Equivalència de noms d'equip entre fonts amb taula manual.
- Perspectiva de gènere: no hi ha dades equivalents de la Liga F en aquestes fonts; es tracta com a limitació explicada.

## Lliurables (carpeta `Practica_Final_LaLiga/`)
- `data/raw/` originals; `data/` CSV finals (`partits`, `equip_temporada`).
- Diccionari de variables (nom, significat, tipus, fet o dimensió).
- PDF de la Part I amb els 5 apartats, redactat perquè l'estudiant l'adapti amb la seva veu.

## Decisions de l'assistent (revisables)
- Període 2012-13 a 2025-26 (coincidència de les dues fonts).
- Gènere com a limitació, sense buscar dades de la Liga F.
- Valor de plantilla = suma del valor de mercat més recent, abans de l'inici de temporada, dels jugadors que hi
  disputen almenys un partit aquella temporada.
