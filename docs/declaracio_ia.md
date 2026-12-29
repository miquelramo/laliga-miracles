# Declaració d'ús d'intel·ligència artificial

Pràctica final de Visualització de dades · LaLiga 2012-13 a 2025-26 · Miquel Ramo García

## 1. Resum

Aquesta declaració cobreix les dues parts de la pràctica i **substitueix la de la Part I**, que no era exacta. Aquella deia que la
localització i la preparació de les dades eren pròpies. En realitat les va fer una eina d'IA a partir de les meves indicacions.

| | Fet per mi | Fet per la IA |
|---|---|---|
| **Part I** | Tema (futbol), decisió de fer-ho sobre tota la Lliga i no sobre l'Espanyol, tria de l'enfocament i dels dos objectius | Localització de les fonts, proposta d'enfocaments, descàrrega, unió i neteja de les dades, càlcul dels indicadors, diccionari i esborrany del document |
| **Part II** | Tria del format (història guiada), aprovació del disseny, tria de l'aspecte visual i de la manera de treballar | Proposta de la història i del disseny, simulació, textos, maquetes, codi del web, tests i esborrany del guió del vídeo |

## 2. Eina

- **Eina:** Claude Code (Anthropic), a l'aplicació d'escriptori.
- **Models:** Claude Opus 5.5 a la Part I (17-11-2026) i Claude Opus 5.6 a la Part II (des del 28-12-2026). A la Part II, part del codi i
  de les revisions les van fer agents auxiliars que la mateixa eina coordina, amb models de la família Claude.

## 3. Part I: prompts i respostes

Els prompts es copien literalment del registre de la conversa. Les respostes es resumeixen.

| # | Prompt | Resposta de l'eina |
|---|---|---|
| 1 | «ara comencem amb un altre que te l'enunciat» + enunciat de la Part I | Pregunta quin tema m'interessa |
| 2 | «sobre futbol m'agrada el meu equip es l'espanyol pero no se on trobar dades de futbol realistess i que siguin fiables» | Proposa football-data.co.uk i Transfermarkt Datasets, després de comprovar que funcionen |
| 3 | «encara res sobre l'espanyol anem a fer-ho amb dades de la lliga espanyola» | Proposa tres enfocaments: A (valor i punts), B (previsibilitat) i C (tots dos combinats) |
| 4 | «vale» | Presenta el disseny de l'opció C: fonts, indicadors nous i preguntes inicials |
| 5 | «vale , despres com a objetctiu m'agradaria totes dues a i b» | Escriu el disseny i el pla amb els dos objectius |
| 6 | «Sí, comença» | Descarrega i uneix les dades, calcula els indicadors, fa el diccionari i redacta el PDF. En la revisió corregeix dos errors propis: el valor de plantilla de l'Atlètic i del Vila-real 2014-15 i la posició final d'alguns equips |
| 7 | «he d'enviar tot o nomes el pdf?» | Només el PDF; recomana adaptar el text a la meva veu |
| 8 | «Al final del PDF indica que al PDF m'he ajudat de la IA per deixar-lo més maco i per organitzar millor les idees i que, o sigui, que les idees i el contingut són originals meus, però que m'he ajudat de la IA de cara a organitzar tot i de que quedi més maco.» | Avisa que la frase no reflecteix l'ús real i proposa una redacció més completa |
| 9 | «Pues eso, es que declarar real, però no la frase sí, sinó que la motivació, el tema, els objectius i tot sí, i després que m'he ajudat de la IA de cara a redactar i maquetar el document. Aquí no s'ha dit ninguna mentira i ja està.» | Afegeix la declaració, que inclou «localitzar i preparar les dades» com a feina de la IA. La versió entregada va quedar amb una altra redacció |
| 10 | «M'ho envies en Word també, porfa?» | Genera el Word amb el mateix contingut |

## 4. Part II: prompts i respostes

| # | Prompt | Resposta de l'eina |
|---|---|---|
| 1 | Enunciat de la Part II, enganxat sencer | Revisa la Part I i les dades, i demana els comentaris del professor |
| 2 | Comentaris del professor, enganxats sencers | Simula 4.000 vegades les 14 temporades i proposa tres formats: història guiada, explorador i joc de pronòstics |
| 3 | «Història guiada. Relat amb scroll des del Girona i un explorador lliure al final» (opció proposada per l'eina) | Escriu el disseny, el fa revisar i en corregeix les contradiccions |
| 4 | «Sí, endavant» (opció proposada per l'eina) | Escriu el pla de construcció i prepara tres maquetes |
| 5 | «Un agent per tasca. Cada tasca la fa un agent i la revisa un altre; costa més» (opció proposada per l'eina) | Genera les dades del web amb tests. Detecta i corregeix un arrodoniment equivocat al disseny |
| 6 | «El marcador. La 2: fosca, amb xifres grans i panell fix més compacte» (opció proposada per l'eina) | Escriu els textos i construeix la pàgina |
| 7 | «ves treballant fins acabarla» | Construeix les escenes, l'explorador i els documents. Cada part la revisa un agent diferent del que l'ha feta |
| 8 | «com va» | Resumeix l'estat i el que em queda per fer |
| 9 | «vale segueix» | La revisió final detecta que la pàgina donava a entendre que l'atzar explicava els miracles. L'eina ho comprova amb un càlcul propi (8 casos reals davant d'uns 17 simulats), ho corregeix i ho incorpora a la història |
| 10 | «esta tot al repositori??», «pots fer una branca privada amb els documents com el guio y tot aixo??», «bueno doncs una branca a part que despres eliminare», «vull q ho pugis a github ja que per entregar-ho no tindre acces a l'ordinador» | Explica que en un repositori públic no hi ha branques privades, i prepara i puja el web i els documents |

## 5. Revisió que n'he fet

Aquest apartat l'ha d'escriure en Miquel amb el que hagi fet de debò. La IA no el pot omplir.

- **Part I.** [A completar per en Miquel: què vas llegir, comprovar o canviar abans d'entregar el document]
- **Part II: textos i xifres.** [A completar per en Miquel: quines xifres has comprovat i com, i quins textos has canviat]
- **Part II: web.** [A completar per en Miquel: en quins dispositius l'has provat i què has demanat corregir]
- **Què n'he après i què no hauria acceptat sense revisar.** [A completar per en Miquel]

## 6. Comprovacions que ha fet la mateixa eina

No substitueixen la meva revisió:

- tests automàtics de les xifres que surten a la història;
- revisió de cada part del codi per un agent diferent del que l'havia escrit;
- proves en un navegador, amb diferents mides de pantalla i amb teclat.
