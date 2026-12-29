"""Enriqueix la taula de partits amb dades de Transfermarkt.

Afegeix estadi, públic, aforament i ocupació, entrenadors, formacions i àrbitre.
L'enllaç és per temporada + equip local + equip visitant (no per data, que pot variar
entre fonts per ajornaments). Escriu data/partits.csv amb els noms d'equip en català.
"""
import math
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
TM = DATA / "raw" / "transfermarkt"


def missing_mappings(names: set[str], mapping: pd.DataFrame) -> list[str]:
    """Noms de football-data que no tenen equivalència a Transfermarkt."""
    return sorted(names - set(mapping["football_data"]))


def occupancy(public: float, seats: float) -> float:
    """Proporció de l'aforament ocupada (0–1). NaN si no se sap el públic o l'aforament."""
    if pd.isna(public) or pd.isna(seats) or seats <= 0:
        return math.nan
    return min(public / seats, 1.0)


def load_mapping() -> pd.DataFrame:
    return pd.read_csv(DATA / "equivalencies_equips.csv")


def main():
    partits = pd.read_csv(DATA / "partits_base.csv")
    mapping = load_mapping()
    missing = missing_mappings(set(partits["local"]) | set(partits["visitant"]), mapping)
    if missing:
        raise SystemExit(f"Equips sense equivalència a data/equivalencies_equips.csv: {missing}")
    to_id = dict(zip(mapping["football_data"], mapping["transfermarkt_club_id"]))
    to_name = dict(zip(mapping["football_data"], mapping["nom"]))

    games = pd.read_csv(TM / "games.csv")
    games = games[(games["competition_id"] == "ES1") & games["season"].between(2012, 2025)].copy()
    games["temporada"] = games["season"].map(lambda y: f"{y}-{(y + 1) % 100:02d}")
    clubs = pd.read_csv(TM / "clubs.csv")[["club_id", "stadium_name", "stadium_seats"]]
    games = games.merge(clubs, left_on="home_club_id", right_on="club_id", how="left")
    # L'aforament de clubs.csv és el de l'estadi actual: només el fem servir si el partit es va jugar en aquell estadi
    same_stadium = games["stadium"] == games["stadium_name"]
    games["aforament"] = games["stadium_seats"].where(same_stadium)
    games = games.rename(columns={
        "stadium": "estadi", "attendance": "public", "referee": "arbitre",
        "home_club_manager_name": "entrenador_local", "away_club_manager_name": "entrenador_visitant",
        "home_club_formation": "formacio_local", "away_club_formation": "formacio_visitant",
        "home_club_id": "id_local", "away_club_id": "id_visitant"})
    extra = ["estadi", "public", "aforament", "entrenador_local", "entrenador_visitant",
             "formacio_local", "formacio_visitant", "arbitre"]

    partits["id_local"] = partits["local"].map(to_id)
    partits["id_visitant"] = partits["visitant"].map(to_id)
    out = partits.merge(games[["temporada", "id_local", "id_visitant"] + extra],
                        on=["temporada", "id_local", "id_visitant"], how="left", validate="one_to_one")
    out["ocupacio"] = [round(occupancy(p, s), 3) for p, s in zip(out["public"], out["aforament"])]
    out["local"] = out["local"].map(to_name)
    out["visitant"] = out["visitant"].map(to_name)
    out = out.drop(columns=["id_local", "id_visitant"])

    linked = out["estadi"].notna()
    print(f"{len(out)} partits; enllaçats amb Transfermarkt: {linked.sum()} ({linked.mean():.1%})")
    print("sense públic:", int(out["public"].isna().sum()), "| amb ocupació:", int(out["ocupacio"].notna().sum()))
    if (~linked).any():
        print(out.loc[~linked, ["temporada", "local", "visitant"]].to_string(index=False))
    out.to_csv(DATA / "partits.csv", index=False)


if __name__ == "__main__":
    sys.exit(main())
