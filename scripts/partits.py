"""Construeix la taula de partits a partir dels CSV de football-data (SP1).

Afegeix les probabilitats implícites de les quotes (sense el marge de la casa d'apostes),
l'índex de sorpresa del resultat i qui era el favorit. Escriu data/partits_base.csv.
"""
import math
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "football_data"
OUT = ROOT / "data" / "partits_base.csv"

# Quota de referència, per ordre de preferència: mitjana del mercat (nova i antiga) i Bet365
ODDS = [("AvgH", "AvgD", "AvgA"), ("BbAvH", "BbAvD", "BbAvA"), ("B365H", "B365D", "B365A")]
FAVOURITE_MARGIN = 0.05
RENAME = {
    "HomeTeam": "local", "AwayTeam": "visitant", "FTHG": "gols_local", "FTAG": "gols_visitant",
    "HTHG": "gols_local_mitja", "HTAG": "gols_visitant_mitja", "HS": "xuts_local", "AS": "xuts_visitant",
    "HST": "xuts_porta_local", "AST": "xuts_porta_visitant", "HF": "faltes_local", "AF": "faltes_visitant",
    "HC": "corners_local", "AC": "corners_visitant", "HY": "grogues_local", "AY": "grogues_visitant",
    "HR": "vermelles_local", "AR": "vermelles_visitant",
}


def implied_probs(h: float, d: float, a: float) -> tuple[float, float, float]:
    """Probabilitats implícites de les quotes 1X2, normalitzades perquè sumin 1."""
    if any(pd.isna(q) or q <= 0 for q in (h, d, a)):
        return (math.nan, math.nan, math.nan)
    inv = (1 / h, 1 / d, 1 / a)
    total = sum(inv)
    return tuple(p / total for p in inv)


def surprise(p_result: float) -> float:
    """Sorpresa del resultat en bits: 1 = resultat que tenia un 50 % de probabilitat."""
    return -math.log2(p_result) if p_result and p_result > 0 else math.nan


def season_label(date: pd.Timestamp) -> str:
    start = date.year if date.month >= 7 else date.year - 1
    return f"{start}-{(start + 1) % 100:02d}"


def season_from_file(path: Path) -> str | None:
    """SP1_1920.csv -> '2019-20'. Més fiable que la data: la 2019-20 es va acabar el juliol de 2020."""
    code = path.stem.split("_")[-1]
    return f"20{code[:2]}-{code[2:]}" if len(code) == 4 and code.isdigit() else None


def pick_odds(row: pd.Series) -> tuple[float, float, float]:
    for cols in ODDS:
        vals = tuple(row.get(c, math.nan) for c in cols)
        if not any(pd.isna(v) for v in vals):
            return vals
    return (math.nan, math.nan, math.nan)


def build_partits(raw_dir: Path, pattern: str = "SP1_*.csv") -> pd.DataFrame:
    files = sorted(raw_dir.glob(pattern))
    raw = pd.concat([pd.read_csv(f, encoding="utf-8-sig") for f in files],
                    keys=[season_from_file(f) for f in files], names=["_temporada", None])
    raw = raw.reset_index(level=0).reset_index(drop=True).dropna(subset=["HomeTeam"])
    df = raw[list(RENAME)].rename(columns=RENAME)
    df.insert(0, "data", pd.to_datetime(raw["Date"], format="mixed", dayfirst=True))
    df.insert(0, "temporada", raw["_temporada"].fillna(df["data"].map(season_label)))
    df["resultat"] = raw["FTR"].map({"H": "L", "D": "E", "A": "V"})

    odds = raw.apply(pick_odds, axis=1, result_type="expand")
    df["quota_local"], df["quota_empat"], df["quota_visitant"] = odds[0], odds[1], odds[2]
    probs = odds.apply(lambda r: implied_probs(r[0], r[1], r[2]), axis=1, result_type="expand")
    df["prob_local"], df["prob_empat"], df["prob_visitant"] = probs[0], probs[1], probs[2]
    df["prob_resultat"] = df.apply(
        lambda r: {"L": r.prob_local, "E": r.prob_empat, "V": r.prob_visitant}[r.resultat], axis=1)
    df["sorpresa"] = df["prob_resultat"].map(surprise)

    diff = df["prob_local"] - df["prob_visitant"]
    df["favorit"] = "cap"
    df.loc[diff >= FAVOURITE_MARGIN, "favorit"] = "local"
    df.loc[diff <= -FAVOURITE_MARGIN, "favorit"] = "visitant"
    won = ((df["favorit"] == "local") & (df["resultat"] == "L")) | \
          ((df["favorit"] == "visitant") & (df["resultat"] == "V"))
    df["guanya_favorit"] = won.astype("boolean").where(df["favorit"] != "cap")
    for c in ("prob_local", "prob_empat", "prob_visitant", "prob_resultat", "sorpresa"):
        df[c] = df[c].round(4)
    return df.sort_values(["data", "local"]).reset_index(drop=True)


if __name__ == "__main__":
    partits = build_partits(RAW)
    partits.to_csv(OUT, index=False)
    print(f"{len(partits)} partits, {partits['temporada'].nunique()} temporades")
    print(partits.groupby("temporada")["local"].nunique().to_dict())
    print("sense probabilitats:", int(partits["prob_local"].isna().sum()))
