# Pràctica final · Part II — Disseny (revisat pel team-lead, pendent d'aprovació)

## 1. Intenció
Un web públic que explica una història amb les dades de LaLiga de la Part I (2012-13 a 2025-26) i acaba amb un
explorador lliure. No és un dashboard: el lector baixa per la pàgina, fa prediccions i veu com un mateix gràfic es transforma.

**Tesi:** el valor de la plantilla marca l'expectativa, l'atzar deixa espai per als miracles, i els miracles gairebé mai duren.

**Dues expectatives, sempre amb el seu nom:**
- *El punt de partida*: el rang per valor de plantilla a l'inici de temporada.
- *El que s'esperava partit a partit*: els punts esperats segons les quotes. **És la mesura principal** de «superar l'expectativa».

L'escena 2 explica el pas de l'una a l'altra amb el Girona: 13è per valor, 6è per punts esperats, 3r al final.

**Vocabulari:** «superar l'expectativa» és fer 10 punts o més per sobre dels esperats (21 casos). «Miracle» es reserva als 8 d'aquests
casos amb un club fora dels sis més cars: no ho són el Madrid 2023-24 ni el Barça 2025-26.

**Públic:** persones que segueixen el futbol sense formació estadística, i el professor de Visualització de dades (UOC).

## 2. Què demana el professor i on es resol
| Comentari | Resposta |
|---|---|
| Començar pel Girona 2023-24 | Escena 1 |
| Deixar descobrir altres equips que superen l'expectativa | Escenes 6 i 7, i explorador |
| Precisar «diners» | Sempre «valor de mercat de la plantilla»; nota visible a l'escena 2 i al mètode |
| Completar la declaració d'IA | Document propi (apartat 8) |

## 3. Objectius, no-objectius i anti-objectius
**Objectius:** respondre les sis preguntes de la Part I; interacció que ajudi a entendre; accés sense registre.

**No-objectius:** predir partits, recomanar apostes, dades de la Liga F, multiidioma, mode fosc, dades en directe.

**Anti-objectius (seria un fracàs):**
- que sembli un tauler de filtres amb text al costat;
- dir que els diners *causen* els punts o que el Girona *només* va tenir sort;
- promocionar les apostes: les quotes són només una mesura de l'expectativa, sense enllaços ni imports a guanyar.

## 4. Restriccions
- Web estàtic per a GitHub Pages, sense compilació ni servidor propi. L'usuari el publica amb el seu compte.
- Ha de funcionar també en un servidor web local.
- Text de la pàgina en català.
- Vídeo de 4 a 6 minuts, gravat per l'usuari.

## 5. Enfocaments considerats
| Enfocament | A favor | En contra |
|---|---|---|
| **Història guiada + explorador (triat per l'usuari)** | S'allunya del dashboard; dona sentit al cas del Girona | Més feina; cal cuidar el mòbil |
| Explorador d'una pantalla | Simple | S'assembla al dashboard desaconsellat |
| Joc de pronòstics | Original | Respon malament la part del valor de plantilla |

## 6. La història
El text va en una columna i el gràfic queda fix al costat (a dalt, al mòbil).

| # | Escena | Gràfic | Interacció | Pregunta de la Part I |
|---|---|---|---|---|
| 0 | Portada: «El 13è més car va acabar 3r» | — | — | — |
| 1 | **El Girona 2023-24** | Línia de punts acumulats davant dels esperats, 38 partits | Passar per cada partit | A2 |
| 2 | **El que val una plantilla** | Dispersió valor (escala logarítmica) – punts: primer la 2023-24, després les 278 files amb valor | *Predicció: de 14 lligues, quantes va guanyar l'equip més car?* (6) | A1 |
| 3 | **Una tarda no és una temporada** | Barres: % de victòries del favorit segons la seva probabilitat; petita línia per temporada | *Predicció: cada quant guanya el favorit?* (56,4 %) | B1 |
| 4 | **Les grans sorpreses** | Punts: els 5.320 partits per índex de sorpresa, amb els 10 més alts etiquetats | Passar per un partit; cercar un club; llista de les 10 més grans | B2 |
| 5 | **Què ha canviat en 14 anys** (context breu, abans del desenllaç) | Dues línies: distància de valor (3 més cars / mediana) i punts per partit a casa i fora | Passar per cada temporada | A3, B3 |
| 6 | **Quants miracles esperaríem?** | 280 punts segons punts reals menys esperats; s'hi superposa una lliga simulada i després el rang de totes | *Predicció: en 14 temporades, amb quina probabilitat algun equip arriba a +21?* (48 %); botó «Simula 14 temporades més» | A2 |
| 7 | **I l'any següent?** | Pendents: punts reals i esperats, l'any de la gesta i el següent | Ressaltar un club | A2 |
| 8 | **Ara tu** | Explorador | Vegeu 6.1 | Totes |
| 9 | **Mètode i límits** | — | — | — |

### 6.1 Explorador
Es tria temporada i club (o es clica un punt). Mostra la dispersió valor–punts, la trajectòria del club com a l'escena 1
i la llista dels seus partits, ordenable per data o per sorpresa. Arrenca amb el RCD Espanyol 2019-20 com a contrast del Girona
(−17,8 punts). L'estat queda a l'adreça per poder compartir-lo.

### 6.2 Simulació
El 48 % i el 0,4 % són xifres de referència, precalculades amb 4.000 repeticions i llavor fixa. El botó genera exemples nous només
il·lustratius, i la pàgina ho diu: cada clic és una mostra, no recalcula la xifra.

### 6.3 Prediccions
Cada predicció és un control lliscant amb el botó «Comprova». Es compara la resposta amb el valor real. Es pot saltar i no es desa res.

## 7. Xifres i com es poden explicar
Totes surten de `data/partits.csv` i `data/equip_temporada.csv`; el generador les recalcula i els tests les comproven.

| Fet | Valor |
|---|---|
| Girona 2023-24 | valor 123,5 M€ (13è), 81 punts, 59,9 esperats, +21,1, 3r |
| Correlació valor–punts | 0,75 (278 files) |
| L'equip més car és campió | 6 de 14 |
| El favorit guanya | 56,4 % dels partits amb favorit |
| Més gran sorpresa | FC Barcelona 1–2 Alavés, 10-09-2016 (2,9 %) |
| Equips-temporada amb +10 o més | 21, de 14 clubs |
| Simulació (4.000 repeticions) | un +21,1 o més del Girona: 0,4 %; d'algun equip: 48 % (±1,6 punts d'error de simulació) |
| Desviació de les diferències | real 6,95; simulada entre 6,70 i 7,91 (95 %) |
| Any següent dels +10 (19 casos; els altres 2 són de la 2025-26) | punts: 72,5 → 59,0 de mitjana, i tots 19 baixen; esperats: 59,5 → 58,8; diferència: +13,0 → +0,2 |
| 3 més cars / mediana | 7,1 (2012-13), mínim 4,5 (2020-21), 7,5 (2025-26) |
| Punts per partit a casa / fora, 2020-21 | 1,53 / 1,18, la diferència més petita de les 14 |

**Límits que el text ha de dir:**
- El valor de plantilla suma la darrera valoració abans de l'1 de juliol dels jugadors que van arribar a jugar amb el club aquella
  temporada. Inclou fitxatges d'hivern. No és pressupost, massa salarial ni despesa en fitxatges.
- Falta el valor d'Atlètic i Vila-real 2014-15: el «més car» d'aquell any es calcula sense ells.
  Els rangs d'aquella temporada queden inflats: el Sevilla hi surt 6è, però podria ser 7è o 8è i llavors seria un novè miracle.
  La pàgina diu «8, i un cas dubtós», i la distància econòmica del 2014-15 es dibuixa com a dada incompleta.
- Els punts esperats surten de les quotes de cada partit, que s'ajusten durant la temporada. No són el pronòstic de l'agost.
- La simulació suposa partits independents i quotes ben calibrades. Que l'atzar sigui *suficient* per explicar la dispersió
  no vol dir que en sigui la *causa*.
- Triar els casos extrems fa esperable que l'any següent s'acostin a la mitjana (regressió a la mitjana). No demostra que l'equip
  empitjorés. L'expectativa mitjana gairebé no es mou; el que baixa són els punts.
- El factor camp baixa sense públic, però la pandèmia va canviar més coses alhora.
- Només futbol masculí.

## 8. Lliurables
| Peça | Contingut |
|---|---|
| `web/` | Carpeta autònoma que serà el repositori: `index.html`, estils, JS, D3 v7 inclòs, `dades/`, scripts, `README.md`, `LICENSE` |
| `docs/guio_video.md` i `.pdf` | Guió de 5 minuts repartit segons els percentatges de l'enunciat |
| `docs/declaracio_ia.md` i `.pdf` | Declaració de les dues parts: eina, prompts literals, resum de les respostes i revisió |

**Dades al repositori.** Condicions consultades el 28-12-2026:
- *football-data.co.uk*: ús gratuït per a particulars, no comercial, i tots els drets reservats. No diu si es poden redistribuir.
  Per prudència **no es publiquen les quotes ni els fitxers originals**: només resultats i indicadors calculats (probabilitats
  arrodonides, sorpresa, punts esperats) i únicament les columnes que la visualització fa servir.
- *Transfermarkt Datasets*: repositori CC0, que no resol els possibles drets de Transfermarkt. Es publica el valor agregat per club,
  mai el de cada jugador.
- Un script baixa els originals (290 MB) i regenera la resta. MIT només per al codi; el README ho separa i cita les fonts.

**Declaració d'IA:** corregeix la de la Part I, que atribuïa a l'estudiant la localització i la preparació de les dades.
Els prompts es copien del registre real. La revisió personal la redacta l'usuari: hi queda un espai marcat, mai un text inventat.

## 9. Accessibilitat
Objectiu WCAG 2.2 AA:
- tot es pot fer amb teclat, amb el focus visible;
- la informació no depèn només del color;
- cada gràfic té un resum en text, i l'explorador una taula equivalent;
- amb `prefers-reduced-motion` no hi ha transicions;
- usable a 320 px d'amplada i amb zoom del 200 %; quan no hi ha prou alçada, el gràfic deixa de ser fix per no tapar text ni focus;
- els 5.320 punts de l'escena 4 no es recorren un a un amb el teclat: hi ha el cercador de club i la llista de sorpreses;
- cada escena amb gràfic té una taula de dades desplegable.

## 10. Verificació
- Tests de Python per a cada xifra de l'apartat 7.
- Simulació del generador amb llavor fixa, perquè la pàgina i el text no es contradiguin.
- Revisió al navegador: escriptori i mòbil, teclat, consola sense errors.
- Prova servint només `web/`, com ho faria GitHub Pages.

## 11. Decisions de l'assistent (revisables)
- D3 v7 i JavaScript sense framework: control fi de les transicions i cap compilació.
- L'aspecte visual es tria entre tres propostes abans de programar les escenes.
- El color es reserva per al club protagonista; la resta, neutre. Sense escuts, per drets de marca.
- La declaració d'IA va en un document propi que cobreix les dues parts; si el Campus té una plantilla, s'hi trasllada.
- Predicció en tres escenes, no en totes, perquè no cansi.
- L'explorador obre amb l'Espanyol; canviable si es vol evitar el biaix d'aficionat esmentat a la Part I.

## 12. A criteri de qui ho construeixi
Estructura interna del JS, format del JSON, tècnica de detecció del scroll, SVG o canvas per als 5.320 punts i textos finals dins dels
límits de l'apartat 7.
