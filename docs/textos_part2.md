# Part II — Direcció visual i textos

L'usuari va triar «El marcador» el 28-12-2026, amb el panell fix més compacte. Els textos d'aquest fitxer van a la pàgina tal com són.
Les xifres entre claus `{…}` es llegeixen de `DADES`; la resta de xifres les comprova la Tasca 6.

## A. Direcció visual

- **Caràcter:** retransmissió. Tema fosc fix, a tot l'ample. Un marcador de quatre xifres i el gràfic queden fixos a dalt; el text avança a sota.
- **Colors:** fons `#171c55`, panells `#222970`, línies `#3a4290`, text `#f4f6ff`, secundari `#c0c7f2`, marques `#8791d3`,
  protagonista `#ffc53d`, focus `#7ff0ff`. L'ambre només per al protagonista de l'escena.
- **Lletra:** titulars i xifres amb Franklin Gothic, Avenir Next o Arial Narrow; text amb Segoe UI o system-ui. Cap lletra externa.
- **Panell:** marcador i gràfic, com a màxim el 58 % de l'alçada de la finestra. La llegenda va dins del panell.
- **Finestra de menys de 620 px d'alçada** (mòbil petit o zoom 200 %): el panell deixa de ser fix i cada pas mostra el seu propi gràfic.
- **Protagonista per forma i color:** ambre i a més rombe, gruix o etiqueta. Mai només color.
- **Anunci de canvis:** el scroll no escriu mai en regions `aria-live`. Només ho fan els controls que mou l'usuari.
- **Marcador:** les etiquetes de l'apartat B són les del primer pas. Un pas pot canviar-les si així el marcador diu el mateix que el text.
- Les taules desplegables i les prediccions van fora del contenidor del panell fix.
- Referència: maqueta `propuesta_2.html`. S'aprofita l'aspecte, no el codi.

## B. Textos

### 0 · Portada
**El 13è més car va acabar 3r**
Girona, temporada 2023-24. El 13è valor de mercat de plantilla de Primera i, al final, la tercera plaça.
Marcador: `81` punts que va fer · `59,9` punts que s'esperaven
Catorze temporades de LaLiga per entendre d'on surten els miracles i per què gairebé mai duren.
Enllaç: «Comença la història» · «Ves a l'explorador»

### 1 · El Girona, partit a partit (`girona`)
Marcador: Partit · Punts · Esperats · Diferència
Com es llegeix: La línia contínua són els punts que sumava el Girona. La discontínua, els que s'esperaven segons les quotes de cada partit. Com més separades, més supera l'expectativa.
- **Set partits, 19 punts.** Se n'esperaven menys de deu.
- **48 punts a mig camí.** Després de 19 partits, el Girona ja en portava gairebé 20 més dels esperats.
- **El Bernabéu l'atura.** Perd 4 a 0 el 10 de febrer. La diferència deixa de créixer, però no desapareix.
- **81 punts i tercera plaça.** Són 21,1 punts més dels esperats, la diferència més gran de les 14 temporades.

Nota: «Esperats» vol dir la mitjana de punts que donaven les probabilitats de les cases d'apostes abans de cada partit. Les fem servir com a termòmetre de l'expectativa, no com a consell.

### 2 · El que val una plantilla (`plantilla`)
Marcador: Valor · Rang per valor · Punts · Posició
Com es llegeix: Cada punt és un equip en una temporada. Cap a la dreta, plantilla més valuosa; cap amunt, més punts. Cada salt de l'eix horitzontal multiplica el valor.
- **La Lliga 2023-24, ordenada per valor.** El Reial Madrid valia 999 milions d'euros; el Girona, 124.
- **Dues expectatives diferents.** Per valor, el Girona era el 13è. Per punts esperats partit a partit, el 6è: les quotes es van anar adaptant al que veien. Va acabar 3r.
- **Catorze temporades.** Les plantilles més valuoses acostumen a fer més punts. La relació és forta (correlació de {correlacio}), però queda molt espai per sobre i per sota.

*Predicció:* **De 14 lligues, quantes en va guanyar l'equip amb la plantilla més valuosa?** (0-14)
Resposta: **6 de 14.** Més de la meitat dels campions no tenien la plantilla més valuosa.
- **Els 14 campions.** Cap no era fora dels tres primers per valor. Guanyar la Lliga sense una gran plantilla no ha passat en aquest període.

Nota: El valor de mercat és una estimació de Transfermarkt del que costaria fitxar els jugadors. No és el pressupost del club, ni els salaris, ni el que va gastar. Sumem els jugadors que van arribar a jugar aquella temporada, amb la seva última valoració abans de l'1 de juliol.

### 3 · Una tarda no és una temporada (`favorit`)
Marcador: Partits · Guanya el favorit · No guanya · Tram
Com es llegeix: Cada barra agrupa partits segons la probabilitat que tenia el favorit. L'alçada és el percentatge que va guanyar de debò. La marca indica l'interval de probabilitat que li donaven. A l'últim pas, la línia mostra el mateix percentatge per temporada.

*Predicció:* **De cada 100 partits amb favorit, quants en guanya?** (0-100)
Resposta: **56.** En gairebé la meitat dels partits, el favorit no guanya: empata o perd.
- **El favorit guanya poc més de la meitat.** I les quotes ja ho saben: quan li donen entre un 50 i un 60 %, guanya el 54 %.
- **Ni els grans favorits són segurs.** Amb més d'un 80 % de probabilitat, van deixar escapar la victòria 28 vegades de 245.
- **Gairebé no ha canviat.** El percentatge ha anat del 51 % (2018-19) al 61 % (2016-17), sense una tendència clara.

Nota: No comptem els partits sense favorit clar, amb menys de 5 punts de diferència entre els dos equips.

### 4 · Les grans sorpreses (`sorpreses`)
Marcador: Partit · Resultat · Probabilitat · Data
Com es llegeix: Cada punt és un dels 5.320 partits. Com més amunt, menys probable era el resultat.
- **Barça 1, Alavés 2.** El 10 de setembre de 2016, l'Alavés guanya al Camp Nou. Les quotes li donaven un 2,9 %.
- **Per sorprendre cal un gran favorit.** En 9 dels 10 resultats més inesperats, el Barça o el Madrid perden a casa.
- **Busca el teu equip.** Ressalta els partits d'un club i mira on cauen.

### 5 · Què ha canviat en 14 anys (`canvis`)
Marcador: Temporada · Distància de valor · Punts a casa · Punts a fora
Com es llegeix: Un gràfic mostra quantes vegades valen més les tres plantilles més cares que una plantilla mitjana. L'altre, els punts per partit dels equips a casa i a fora.
- **La distància va baixar i ha tornat.** Les tres plantilles més cares valien 7,1 vegades la mediana el 2012-13, 4,5 el 2020-21 i 7,5 el 2025-26.
- **A casa es fan més punts.** En totes 14 temporades, els locals fan més punts que els visitants.
- **L'any sense públic.** El 2020-21 l'avantatge de jugar a casa va ser el més petit. Coincideix amb els estadis buits, però la pandèmia va canviar més coses: calendari, descans i plantilles. No podem dir que el públic en sigui la causa.

Nota: Falta el valor de plantilla de l'Atlètic i del Vila-real del 2014-15. Per això aquell punt és buit: la dada és incompleta.

### 6 · Quants superarien l'expectativa per atzar? (`miracles`)
Marcador: Diferència · Equips amb +10 o més · A la simulació · Màxim
Com es llegeix: Cada punt és un equip en una temporada: 280 en total. A la dreta, els que van fer més punts dels esperats; a l'esquerra, els que en van fer menys.
- **El Girona, sol a l'extrem.** Cap altre equip no arriba a +20. En total, 21 equips van superar l'expectativa en 10 punts o més.
- **I si tot fos atzar?** Hem jugat de nou les 14 temporades 4.000 vegades, sortejant cada partit amb les seves probabilitats.

*Predicció:* **En 14 temporades sortejades així, quina probabilitat hi ha que algun equip arribi a +21?** (0-100 %)
Resposta: **{prob_algun} %.** Gairebé una de cada dues vegades. Que sigui precisament aquell Girona, només un 0,4 %.
- **L'atzar en faria una quantitat semblant.** En una simulació típica, 25 equips superen l'expectativa en 10 punts o més, gairebé sempre entre 17 i 33. A la realitat, 21.

Botó: «Simula 14 temporades més». Avís: Cada clic és un exemple nou, no canvia les xifres del text.
Nota: Això no demostra que el Girona només tingués sort. Diu que les diferències que veiem són de la mida que l'atzar ja produiria. La simulació suposa que cada partit és independent i que les quotes encerten bé les probabilitats. L'escena següent suggereix que això no es compleix del tot.

### 7 · I l'any següent? (`seguent`)
Marcador: Punts, any de la gesta · Punts, any següent · Esperats, any de la gesta · Esperats, any següent
Com es llegeix: Cada línia és un equip que va superar l'expectativa en 10 punts o més. A l'esquerra, aquell any; a la dreta, el següent. Els rombes són els miracles: clubs que no eren entre els sis més valuosos. A l'últim pas, els casos reals es comparen amb la simulació.
- **Tots 19 baixen.** De mitjana, passen de 72,5 punts a 59,0.
- **L'expectativa gairebé no es mou.** De 59,5 a 58,8 de mitjana. El que baixa són els punts.
- **El Girona, de 81 a 41.** El 2024-25 en va fer 11,3 menys dels esperats.
- **Vuit miracles, i un cas dubtós.** En diem miracle quan el club, a més, no era entre els sis més valuosos. Obre'n un a l'explorador: [llista enllaçada dels 8]. El Sevilla 2014-15 hi podria entrar, però falten dades per saber quin lloc ocupava per valor.
- **Menys miracles dels que esperaríem.** Amb la mateixa simulació n'esperaríem uns 17, gairebé sempre entre 11 i 25, i n'hi ha 8. Amb els sis clubs més valuosos de cada any passa al revés: n'esperaríem 7 i n'hi ha 13. Potser les quotes esperaven una mica massa dels modestos i una mica poc dels grans.
  Marcador: Miracles reals 8 · A la simulació 17 · Grans, reals 13 · Grans, a la simulació 7

Nota: Quan triem els casos més extrems, el més normal és que l'any següent siguin menys extrems. En estadística se'n diu regressió a la mitjana, i no vol dir que l'equip empitjorés. Dos equips del 2025-26 encara no tenen any següent.

### 8 · Ara tu (`explorador`)
Tria una temporada i un club. Comencem per l'Espanyol 2019-20, l'altra cara del Girona: 17,8 punts menys dels esperats.
Llista: «Els 21 que van superar l'expectativa», amb enllaços a cada cas i la diferència.
Avisos: en triar temporada, «Aquell any, {club} no jugava a Primera. Et mostrem {altre}, el que més va superar l'expectativa.» · en obrir un enllaç, «Aquell any, {club} no jugava a Primera. Et mostrem l'Espanyol 2019-20.» · «No hem trobat aquesta combinació. Et mostrem l'Espanyol 2019-20.» · «Sense valor de plantilla: Transfermarkt no en té les dades completes.»

### 9 · Com ho hem fet (`metode`)
**D'on surten les dades.** Resultats i quotes de football-data.co.uk; valors de mercat del projecte Transfermarkt Datasets, amb dades fins al juliol de 2026. Són 5.320 partits de 14 temporades, unides per temporada, equip local i visitant.
**Què vol dir «esperats».** Convertim les quotes en probabilitats, traient el marge de la casa d'apostes. Una victòria val 3 punts i un empat 1: la mitjana ponderada són els punts esperats. Les quotes canvien durant la temporada; no són un pronòstic fet a l'agost.
**Què no podem dir.** Aquestes dades mostren relacions, no causes. No diuen que el valor de la plantilla faci guanyar punts ni per què un equip supera l'expectativa.
**Qui no hi surt.** Només hi ha futbol masculí. No vam trobar dades equivalents de la Liga F: quotes, valors de mercat i públic de cada partit durant tants anys. Aquesta absència també és una dada.
**Les apostes poden crear addicció.** Aquí les quotes són només una font de dades.
**Ús d'intel·ligència artificial.** Aquest web s'ha fet amb l'ajuda de Claude Code. La declaració detallada s'entrega amb la pràctica.
