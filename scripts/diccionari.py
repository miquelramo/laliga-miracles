"""Diccionari de variables de les dues taules finals.

Per a cada variable: significat, tipus, rol (fet a estudiar o dimensió que l'organitza) i origen.
Escriu data/diccionari_variables.csv.
"""
from pathlib import Path

import pandas as pd

DATA = Path(__file__).resolve().parent.parent / "data"
Q, C, T, B = "quantitativa", "categòrica", "temporal", "booleana"
FET, DIM = "fet", "dimensió"
FD, TM, CALC = "football-data", "Transfermarkt", "calculada"

PARTITS = [
    ("temporada", "Temporada de LaLiga (de 2012-13 a 2025-26)", T, DIM, FD),
    ("data", "Data del partit", T, DIM, FD),
    ("local", "Equip que juga a casa", C, DIM, FD),
    ("visitant", "Equip que juga fora", C, DIM, FD),
    ("gols_local", "Gols de l'equip local al final del partit", Q, FET, FD),
    ("gols_visitant", "Gols de l'equip visitant al final del partit", Q, FET, FD),
    ("gols_local_mitja", "Gols de l'equip local a la mitja part", Q, FET, FD),
    ("gols_visitant_mitja", "Gols de l'equip visitant a la mitja part", Q, FET, FD),
    ("xuts_local", "Xuts totals de l'equip local", Q, FET, FD),
    ("xuts_visitant", "Xuts totals de l'equip visitant", Q, FET, FD),
    ("xuts_porta_local", "Xuts entre els tres pals de l'equip local", Q, FET, FD),
    ("xuts_porta_visitant", "Xuts entre els tres pals de l'equip visitant", Q, FET, FD),
    ("faltes_local", "Faltes comeses per l'equip local", Q, FET, FD),
    ("faltes_visitant", "Faltes comeses per l'equip visitant", Q, FET, FD),
    ("corners_local", "Córners a favor de l'equip local", Q, FET, FD),
    ("corners_visitant", "Córners a favor de l'equip visitant", Q, FET, FD),
    ("grogues_local", "Targetes grogues de l'equip local", Q, FET, FD),
    ("grogues_visitant", "Targetes grogues de l'equip visitant", Q, FET, FD),
    ("vermelles_local", "Targetes vermelles de l'equip local", Q, FET, FD),
    ("vermelles_visitant", "Targetes vermelles de l'equip visitant", Q, FET, FD),
    ("resultat", "Resultat final: L (guanya el local), E (empat), V (guanya el visitant)", C, FET, FD),
    ("quota_local", "Quota d'aposta abans del partit per a la victòria local (mitjana del mercat o Bet365)", Q, FET, FD),
    ("quota_empat", "Quota d'aposta abans del partit per a l'empat", Q, FET, FD),
    ("quota_visitant", "Quota d'aposta abans del partit per a la victòria visitant", Q, FET, FD),
    ("prob_local", "Probabilitat de victòria local segons les quotes, sense el marge de la casa d'apostes", Q, FET, CALC),
    ("prob_empat", "Probabilitat d'empat segons les quotes, sense el marge", Q, FET, CALC),
    ("prob_visitant", "Probabilitat de victòria visitant segons les quotes, sense el marge", Q, FET, CALC),
    ("prob_resultat", "Probabilitat que les quotes donaven al resultat que finalment es va produir", Q, FET, CALC),
    ("sorpresa", "Índex de sorpresa del resultat en bits (-log2 de prob_resultat): 1 = resultat amb un 50 % de probabilitat", Q, FET, CALC),
    ("favorit", "Equip favorit segons les quotes (local, visitant o cap si la diferència és inferior a 5 punts)", C, DIM, CALC),
    ("guanya_favorit", "Si el favorit va guanyar el partit (buit quan no hi havia favorit)", B, FET, CALC),
    ("estadi", "Estadi on es va jugar el partit", C, DIM, TM),
    ("public", "Espectadors al partit (buit a la temporada 2020-21 i el final de la 2019-20, a porta tancada)", Q, FET, TM),
    ("aforament", "Places de l'estadi; només quan el partit es juga a l'estadi actual del club", Q, FET, TM),
    ("ocupacio", "Proporció de l'aforament ocupada (públic / aforament, de 0 a 1)", Q, FET, CALC),
    ("entrenador_local", "Entrenador de l'equip local", C, DIM, TM),
    ("entrenador_visitant", "Entrenador de l'equip visitant", C, DIM, TM),
    ("formacio_local", "Sistema de joc inicial de l'equip local (p. ex. 4-3-3)", C, DIM, TM),
    ("formacio_visitant", "Sistema de joc inicial de l'equip visitant", C, DIM, TM),
    ("arbitre", "Àrbitre principal del partit", C, DIM, TM),
    ("valor_local_meur", "Valor de mercat de la plantilla local a l'inici de temporada, en milions d'euros", Q, FET, CALC),
    ("valor_visitant_meur", "Valor de mercat de la plantilla visitant a l'inici de temporada, en milions d'euros", Q, FET, CALC),
    ("diferencia_valor_meur", "Diferència de valor de plantilla entre local i visitant, en milions d'euros", Q, FET, CALC),
]

EQUIP_TEMPORADA = [
    ("temporada", "Temporada de LaLiga", T, DIM, FD),
    ("equip", "Nom del club (en català)", C, DIM, FD),
    ("valor_plantilla_meur", "Suma de l'última valoració de mercat abans de l'1 de juliol dels jugadors que van jugar almenys un partit de Lliga amb el club, en milions d'euros (buit per a Atlètic i Vila-real 2014-15: Transfermarkt no en té la plantilla completa)", Q, FET, CALC),
    ("rang_valor", "Posició del club per valor de plantilla dins de la temporada (1 = el més car)", Q, DIM, CALC),
    ("punts", "Punts a la Lliga (3 per victòria, 1 per empat)", Q, FET, CALC),
    ("posicio", "Posició final oficial a la classificació (última jornada, amb els desempats de la Lliga)", Q, DIM, TM),
    ("victories", "Partits guanyats", Q, FET, CALC),
    ("empats", "Partits empatats", Q, FET, CALC),
    ("derrotes", "Partits perduts", Q, FET, CALC),
    ("gols_favor", "Gols marcats", Q, FET, CALC),
    ("gols_contra", "Gols rebuts", Q, FET, CALC),
    ("diferencia_gols", "Gols a favor menys gols en contra", Q, FET, CALC),
    ("punts_esperats", "Punts que s'esperaven segons les quotes de cada partit (3 × prob. victòria + prob. empat)", Q, FET, CALC),
    ("diferencia_punts", "Punts reals menys punts esperats: positiu = va rendir per sobre del que s'esperava", Q, FET, CALC),
    ("punts_casa", "Punts aconseguits a casa", Q, FET, CALC),
    ("punts_fora", "Punts aconseguits fora", Q, FET, CALC),
    ("public_mitja", "Mitjana d'espectadors als partits a casa", Q, FET, CALC),
    ("ocupacio_mitja", "Ocupació mitjana de l'estadi als partits a casa (0 a 1)", Q, FET, CALC),
]


def build_dictionary() -> pd.DataFrame:
    cols = ["variable", "descripcio", "tipus", "rol", "origen"]
    return pd.concat([pd.DataFrame(PARTITS, columns=cols).assign(taula="partits"),
                      pd.DataFrame(EQUIP_TEMPORADA, columns=cols).assign(taula="equip_temporada")],
                     ignore_index=True)[["taula"] + cols]


if __name__ == "__main__":
    d = build_dictionary()
    d.to_csv(DATA / "diccionari_variables.csv", index=False, encoding="utf-8-sig")
    print(d.groupby(["taula", "rol"]).size())
