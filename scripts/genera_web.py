"""Genera les dades del web a partir de les taules de la Part I.

Llegeix partits.csv, equip_temporada.csv i diccionari_variables.csv i escriu, dins de web/:
js/dades.js (window.DADES, amb les xifres de referència i la simulació) i els CSV publicats a dades/,
només amb les columnes que la visualització fa servir (sense quotes).

Ús: python scripts/genera_web.py [--data CARPETA]
"""
import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd

WEB = Path(__file__).resolve().parent.parent

# Nom original -> nom a window.DADES; les claus són també les columnes dels CSV publicats
COLS_PARTITS = {"temporada": "t", "data": "data", "local": "local", "visitant": "visitant", "gols_local": "gl",
                "gols_visitant": "gv", "resultat": "res", "prob_local": "pl", "prob_empat": "pe",
                "prob_visitant": "pv", "sorpresa": "sorpresa"}
COLS_EQUIPS = {"temporada": "t", "equip": "equip", "valor_plantilla_meur": "valor", "rang_valor": "rang",
               "punts": "punts", "posicio": "pos", "punts_esperats": "esperats", "diferencia_punts": "dif"}

GIRONA = ("2023-24", "Girona FC")
LLINDAR = 10  # punts per sobre dels esperats per «superar l'expectativa»
RANG_MIRACLE = 7  # «miracle»: a més, fora dels sis clubs més cars
TALLS_FAVORIT = [0, .4, .5, .6, .7, .8, 1]
# La descripció original cita prob_resultat, una columna que no es publica
DESCRIPCIO_SORPRESA = ("Índex de sorpresa del resultat en bits (-log2 de la probabilitat que les quotes donaven al "
                       "resultat que es va produir): 1 = resultat amb un 50 % de probabilitat")


def carpeta_dades() -> Path:
    """Carpeta d'entrada per defecte: web/data i, si no té les taules, data/ de la carpeta pare."""
    propia = WEB / "data"
    return propia if (propia / "partits.csv").is_file() else WEB.parent / "data"


def taula_equips(equip_temporada: pd.DataFrame) -> pd.DataFrame:
    """Columnes de la taula equip-temporada que fa servir el web, amb els noms curts."""
    t = equip_temporada[list(COLS_EQUIPS)].rename(columns=COLS_EQUIPS)
    t["rang"] = t["rang"].astype("Int64")
    return t


def simula(partits: pd.DataFrame, equips: pd.DataFrame, n: int = 4000, llavor: int = 1) -> dict:
    """Torna a jugar `n` vegades tots els partits segons les probabilitats de les quotes.

    Torna la probabilitat que el Girona 2023-24 (i que algun equip-temporada) tingui una diferència
    punts - esperats com la real del Girona o més gran, i la banda (percentils 2,5 / 50 / 97,5) del
    nombre d'equips amb diferència >= 10 (tots; els miracles, fora dels sis clubs més cars; i els grans, els
    sis més cars) i de la desviació típica de les diferències. Els equips sense valor no són de cap dels dos grups."""
    p = partits[["prob_local", "prob_empat", "prob_visitant"]].to_numpy(float)
    claus = pd.MultiIndex.from_arrays([pd.concat([partits["temporada"]] * 2),
                                       pd.concat([partits["local"], partits["visitant"]])])
    codis, columnes = pd.factorize(claus)
    m = len(partits)
    # Matrius d'incidència partit x equip-temporada: a casa i fora
    casa = np.zeros((m, len(columnes)), np.float32)
    fora = np.zeros_like(casa)
    casa[np.arange(m), codis[:m]] = 1
    fora[np.arange(m), codis[m:]] = 1
    # Els punts esperats s'arrodoneixen igual que a la taula equip-temporada
    esperats = np.round((3 * p[:, 0] + p[:, 1]) @ casa + (3 * p[:, 2] + p[:, 1]) @ fora, 1)

    girona = columnes.get_loc(GIRONA)
    real = partits["resultat"]
    punts_girona = (real.map({"L": 3, "E": 1, "V": 0}).to_numpy() @ casa[:, girona]
                    + real.map({"V": 3, "E": 1, "L": 0}).to_numpy() @ fora[:, girona])
    fita = round(float(punts_girona - esperats[girona]), 1)

    q = p / p.sum(axis=1, keepdims=True)
    tall_local, tall_empat = q[:, 0], q[:, 0] + q[:, 1]
    rng = np.random.default_rng(llavor)
    difs = []
    for inici in range(0, n, 500):  # per blocs, per no omplir la memòria
        u = rng.random((min(500, n - inici), m))
        local, empat = u < tall_local, (u >= tall_local) & (u < tall_empat)
        visitant = u >= tall_empat
        punts = ((3 * local + empat).astype(np.float32) @ casa
                 + (3 * visitant + empat).astype(np.float32) @ fora)
        difs.append(np.round(punts - esperats, 1))
    difs = np.vstack(difs)
    supera = difs >= LLINDAR
    rang = equips.set_index(["t", "equip"])["rang"].reindex(columnes)
    modestos = (rang >= RANG_MIRACLE).fillna(False).to_numpy(bool)
    grans = (rang < RANG_MIRACLE).fillna(False).to_numpy(bool)

    def banda(valors, decimals):
        return {k: round(float(v), decimals)
                for k, v in zip(("p2_5", "p50", "p97_5"), np.percentile(valors, [2.5, 50, 97.5]))}

    return {"prob_girona": float((difs[:, girona] >= fita).mean()),
            "prob_algun": float((difs >= fita).any(axis=1).mean()),
            "banda": {"superen": banda(supera.sum(axis=1), 1),
                      "miracles": banda(supera[:, modestos].sum(axis=1), 1),
                      "grans": banda(supera[:, grans].sum(axis=1), 1),
                      "desviacio": banda(difs.std(axis=1), 2)}}


def dubtosos(equips: pd.DataFrame) -> pd.Series:
    """Equips que superen l'expectativa entre els sis més cars, però que podrien no ser-ho: si els valors
    que falten aquella temporada fossin més alts, quedarien fora dels sis primers."""
    falten = equips["valor"].isna().groupby(equips["t"]).transform("sum")
    rang = equips["rang"]
    return ((equips["dif"] >= LLINDAR) & (rang < RANG_MIRACLE)
            & (rang + falten >= RANG_MIRACLE)).fillna(False).astype(bool)


def any_seguent(equips: pd.DataFrame) -> pd.DataFrame:
    """Per a cada equip que supera l'expectativa i torna a jugar a Primera, l'any de la gesta i el següent."""
    temporades = sorted(equips["t"].unique())
    seguent = equips[["t", "equip", "punts", "esperats", "dif"]].copy()
    seguent["t"] = seguent["t"].map(dict(zip(temporades[1:], temporades[:-1])))  # temporada anterior
    actual = equips.assign(dubtos=dubtosos(equips))
    s = actual[actual["dif"] >= LLINDAR].merge(seguent, on=["t", "equip"], suffixes=("", "_seg"))
    s["miracle"] = (s["rang"] >= RANG_MIRACLE).fillna(False).astype(bool)
    return s[["t", "equip", "rang", "punts", "esperats", "dif", "punts_seg", "esperats_seg", "dif_seg", "miracle", "dubtos"]]


def trams_favorit(partits: pd.DataFrame) -> list:
    """Percentatge de victòries del favorit segons la seva probabilitat (només partits amb favorit)."""
    f = partits[partits["favorit"] != "cap"]
    prob = f[["prob_local", "prob_visitant"]].max(axis=1)
    guanya = f["guanya_favorit"].astype(bool)
    trams = []
    for a, b in zip(TALLS_FAVORIT[:-1], TALLS_FAVORIT[1:]):
        g = guanya[(prob >= a) & (prob < b)]
        trams.append({"min": a, "max": b, "partits": len(g), "guanyats": int(g.sum()),
                      "pct": round(float(g.mean()), 4) if len(g) else None})
    return trams


def referencia(partits: pd.DataFrame, equips: pd.DataFrame) -> dict:
    """Totes les xifres de referència que cita la pàgina."""
    supera = equips["dif"] >= LLINDAR
    favorit = partits.loc[partits["favorit"] != "cap", "guanya_favorit"].astype(bool)
    sim = simula(partits, equips)
    return {"correlacio": round(float(equips["valor"].corr(equips["punts"])), 3),
            "campio_mes_car": int(((equips["pos"] == 1) & (equips["rang"] == 1).fillna(False)).sum()),
            "favorit_global": round(float(favorit.mean()), 4),
            "trams_favorit": trams_favorit(partits),
            "prob_girona": sim["prob_girona"],
            "prob_algun": sim["prob_algun"],
            "banda": sim["banda"],
            "any_seguent": registres(any_seguent(equips)),
            "superen": int(supera.sum()),
            "miracles": int((supera & (equips["rang"] >= RANG_MIRACLE).fillna(False)).sum()),
            "grans": int((supera & (equips["rang"] < RANG_MIRACLE).fillna(False)).sum()),
            "dubtosos": int(dubtosos(equips).sum())}


def temporades(partits: pd.DataFrame, equips: pd.DataFrame) -> list:
    """Context per temporada: punts per partit a casa i fora, bretxa de valor i encert del favorit."""
    files = []
    for t, p in partits.groupby("temporada"):
        tots = equips.loc[equips["t"] == t, "valor"]
        valors = tots.dropna()
        favorit = p.loc[p["favorit"] != "cap", "guanya_favorit"].astype(bool)
        files.append({"t": t,
                      "casa": round(float(p["resultat"].map({"L": 3, "E": 1, "V": 0}).mean()), 3),
                      "fora": round(float(p["resultat"].map({"V": 3, "E": 1, "L": 0}).mean()), 3),
                      # mitjana dels 3 valors més alts entre la mediana
                      "bretxa": round(float(valors.nlargest(3).mean() / valors.median()), 1),
                      "favorit": round(float(favorit.mean()), 4),
                      "incompleta": bool(tots.isna().any())})
    return files


def registres(df: pd.DataFrame) -> list:
    """DataFrame a llista de diccionaris amb tipus de JSON (NaN -> null)."""
    return json.loads(df.to_json(orient="records", force_ascii=False, double_precision=4))


def escriu_js(cami: Path, equips: list, partits: pd.DataFrame, context: list, ref: dict):
    """Escriu dades.js. Els partits van compactes (llistes, i índexs per a temporada i equips)
    i s'expandeixen a objectes en carregar."""
    temps = sorted(partits["t"].unique())
    noms = sorted(set(partits["local"]) | set(partits["visitant"]))
    compacte = partits.assign(t=partits["t"].map(temps.index), local=partits["local"].map(noms.index),
                              visitant=partits["visitant"].map(noms.index))

    def js(x):
        return json.dumps(x, ensure_ascii=False, separators=(",", ":"), allow_nan=False)

    cami.parent.mkdir(parents=True, exist_ok=True)
    cami.write_text(
        "// Generat per scripts/genera_web.py: no l'editeu a mà\n"
        "(function () {\n"
        f"const temps = {js(temps)};\n"
        f"const noms = {js(noms)};\n"
        f"const partits = {js(compacte.values.tolist())};\n"
        "window.DADES = {\n"
        f"equips: {js(equips)},\n"
        "partits: partits.map(([t, data, local, visitant, gl, gv, res, pl, pe, pv, sorpresa]) =>\n"
        "  ({t: temps[t], data, local: noms[local], visitant: noms[visitant], gl, gv, res, pl, pe, pv, "
        "sorpresa})),\n"
        f"temporades: {js(context)},\n"
        f"referencia: {js(ref)}\n"
        "};\n"
        "})();\n", encoding="utf-8", newline="\n")


def genera(data: Path, web: Path = WEB):
    """Llegeix les taules de `data` i escriu js/dades.js i dades/*.csv dins de `web`."""
    partits = pd.read_csv(data / "partits.csv")
    equip_temporada = pd.read_csv(data / "equip_temporada.csv")
    diccionari = pd.read_csv(data / "diccionari_variables.csv", encoding="utf-8-sig")

    publicats = partits[list(COLS_PARTITS)].copy()
    for c in ("prob_local", "prob_empat", "prob_visitant", "sorpresa"):
        publicats[c] = publicats[c].round(3)
    equips_csv = equip_temporada[list(COLS_EQUIPS)].copy()
    equips_csv["rang_valor"] = equips_csv["rang_valor"].astype("Int64")

    dades = web / "dades"
    dades.mkdir(parents=True, exist_ok=True)
    publicats.to_csv(dades / "partits.csv", index=False, lineterminator="\n")
    equips_csv.to_csv(dades / "equip_temporada.csv", index=False, lineterminator="\n")
    diccionari.loc[diccionari["variable"] == "sorpresa", "descripcio"] = DESCRIPCIO_SORPRESA
    columnes = {"partits": list(COLS_PARTITS), "equip_temporada": list(COLS_EQUIPS)}
    pd.concat([diccionari[(diccionari["taula"] == t) & diccionari["variable"].isin(c)]
               for t, c in columnes.items()]).to_csv(
        dades / "diccionari_variables.csv", index=False, encoding="utf-8-sig", lineterminator="\n")

    equips = taula_equips(equip_temporada)
    escriu_js(web / "js" / "dades.js", registres(equips), publicats.rename(columns=COLS_PARTITS),
              temporades(partits, equips), referencia(partits, equips))


def main():
    args = argparse.ArgumentParser(description="Genera les dades del web")
    args.add_argument("--data", type=Path, default=carpeta_dades(), help="carpeta amb les taules d'entrada")
    genera(args.parse_args().data)
    print(f"dades.js: {(WEB / 'js' / 'dades.js').stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
