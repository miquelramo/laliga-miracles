"""Construeix la taula equip-temporada: valor de la plantilla davant del rendiment.

Una fila per club i temporada amb el valor de mercat de la plantilla a l'inici de temporada,
la classificació (punts, posició, gols), els punts esperats segons les apostes i el públic.
Escriu data/equip_temporada.csv.
"""
import math
from datetime import date
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
TM = DATA / "raw" / "transfermarkt"


MIN_PLAYERS = 18


def squad_value(appearances: pd.DataFrame, valuations: pd.DataFrame, club_id: int, season_start: date,
                min_players: int = MIN_PLAYERS) -> float:
    """Suma, per als jugadors amb almenys un partit amb el club aquella temporada,
    de la seva última valoració de mercat anterior a l'inici de temporada (en euros).
    NaN si Transfermarkt té menys de `min_players` jugadors: la plantilla està incompleta."""
    season = season_start.year
    players = appearances.loc[(appearances["player_club_id"] == club_id) & (appearances["season"] == season),
                              "player_id"].unique()
    if len(players) < min_players:
        return math.nan
    before = valuations[valuations["player_id"].isin(players) & (valuations["date"] < pd.Timestamp(season_start))]
    last = before.sort_values("date").groupby("player_id")["market_value_in_eur"].last()
    return float(last.sum())


def standings(partits: pd.DataFrame) -> pd.DataFrame:
    """Classificació i rendiment esperat per equip i temporada a partir dels partits."""
    home = pd.DataFrame({
        "temporada": partits["temporada"], "equip": partits["local"], "casa": True,
        "gf": partits["gols_local"], "gc": partits["gols_visitant"],
        "punts": partits["resultat"].map({"L": 3, "E": 1, "V": 0}),
        "punts_esperats": 3 * partits["prob_local"] + partits["prob_empat"],
        "public": partits["public"], "ocupacio": partits["ocupacio"]})
    away = pd.DataFrame({
        "temporada": partits["temporada"], "equip": partits["visitant"], "casa": False,
        "gf": partits["gols_visitant"], "gc": partits["gols_local"],
        "punts": partits["resultat"].map({"V": 3, "E": 1, "L": 0}),
        "punts_esperats": 3 * partits["prob_visitant"] + partits["prob_empat"]})
    rows = pd.concat([home, away], ignore_index=True)
    rows["punts_casa"] = rows["punts"].where(rows["casa"], 0)
    rows["punts_fora"] = rows["punts"].where(~rows["casa"], 0)

    t = rows.groupby(["temporada", "equip"]).agg(
        punts=("punts", "sum"), victories=("punts", lambda s: (s == 3).sum()),
        empats=("punts", lambda s: (s == 1).sum()), derrotes=("punts", lambda s: (s == 0).sum()),
        gols_favor=("gf", "sum"), gols_contra=("gc", "sum"), punts_esperats=("punts_esperats", "sum"),
        punts_casa=("punts_casa", "sum"), punts_fora=("punts_fora", "sum"),
        public_mitja=("public", "mean"), ocupacio_mitja=("ocupacio", "mean")).reset_index()
    t["diferencia_gols"] = t["gols_favor"] - t["gols_contra"]
    # Desempat simplificat (la Lliga fa servir l'enfrontament directe): diferència i gols a favor
    t = t.sort_values(["temporada", "punts", "diferencia_gols", "gols_favor"], ascending=[True, False, False, False])
    t["posicio"] = t.groupby("temporada").cumcount() + 1
    t["punts_esperats"] = t["punts_esperats"].round(1)
    t["diferencia_punts"] = (t["punts"] - t["punts_esperats"]).round(1)
    t["public_mitja"] = t["public_mitja"].round(0)
    t["ocupacio_mitja"] = t["ocupacio_mitja"].round(3)
    return t.reset_index(drop=True)


def final_positions(games: pd.DataFrame) -> pd.DataFrame:
    """Posició oficial de cada club a l'última jornada, segons Transfermarkt (aplica l'enfrontament directe)."""
    home = games[["season", "date", "home_club_id", "home_club_position"]].set_axis(
        ["season", "date", "club_id", "posicio"], axis=1)
    away = games[["season", "date", "away_club_id", "away_club_position"]].set_axis(
        ["season", "date", "club_id", "posicio"], axis=1)
    rows = pd.concat([home, away]).dropna(subset=["posicio"]).sort_values("date")
    last = rows.groupby(["season", "club_id"]).tail(1)
    return last.assign(posicio=last["posicio"].astype(int))[["season", "club_id", "posicio"]].reset_index(drop=True)


def add_team_values(partits: pd.DataFrame, table: pd.DataFrame) -> pd.DataFrame:
    """Afegeix al partit el valor de plantilla de cada equip i la diferència (local - visitant), en M€."""
    vals = table[["temporada", "equip", "valor_plantilla_meur"]]
    out = partits.drop(columns=["valor_local_meur", "valor_visitant_meur", "diferencia_valor_meur"], errors="ignore")
    out = out.merge(vals.rename(columns={"equip": "local", "valor_plantilla_meur": "valor_local_meur"}),
                    on=["temporada", "local"], how="left")
    out = out.merge(vals.rename(columns={"equip": "visitant", "valor_plantilla_meur": "valor_visitant_meur"}),
                    on=["temporada", "visitant"], how="left")
    out["diferencia_valor_meur"] = (out["valor_local_meur"] - out["valor_visitant_meur"]).round(1)
    return out


def main():
    partits = pd.read_csv(DATA / "partits.csv")
    mapping = pd.read_csv(DATA / "equivalencies_equips.csv")
    to_id = dict(zip(mapping["nom"], mapping["transfermarkt_club_id"]))

    games = pd.read_csv(TM / "games.csv", usecols=["game_id", "competition_id", "season", "date", "home_club_id",
                                                   "away_club_id", "home_club_position", "away_club_position"])
    games = games[(games["competition_id"] == "ES1") & games["season"].between(2012, 2025)]
    apps = pd.read_csv(TM / "appearances.csv", usecols=["game_id", "player_id", "player_club_id"])
    apps = apps.merge(games[["game_id", "season"]], on="game_id")
    vals = pd.read_csv(TM / "player_valuations.csv", usecols=["player_id", "date", "market_value_in_eur"],
                       parse_dates=["date"])
    vals = vals[vals["player_id"].isin(apps["player_id"].unique())]

    t = standings(partits)
    # Posició oficial de Transfermarkt en lloc del desempat simplificat de standings()
    official = final_positions(games)
    official["temporada"] = official["season"].map(lambda y: f"{y}-{(y + 1) % 100:02d}")
    official["equip"] = official["club_id"].map({v: k for k, v in to_id.items()})
    t = t.drop(columns="posicio").merge(official[["temporada", "equip", "posicio"]], on=["temporada", "equip"],
                                        how="left", validate="one_to_one")
    assert t["posicio"].notna().all(), "club-temporada sense posició oficial"
    assert (t.groupby("temporada")["posicio"].nunique() == 20).all(), "posicions repetides en alguna temporada"
    t["valor_plantilla_meur"] = [
        round(squad_value(apps, vals, to_id[e], date(int(s[:4]), 7, 1)) / 1e6, 1)
        for e, s in zip(t["equip"], t["temporada"])]
    t["rang_valor"] = t.groupby("temporada")["valor_plantilla_meur"].rank(ascending=False, method="min").astype("Int64")
    print("valor de plantilla buit (plantilla incompleta a Transfermarkt):",
          t.loc[t["valor_plantilla_meur"].isna(), ["temporada", "equip"]].values.tolist())
    cols = ["temporada", "equip", "valor_plantilla_meur", "rang_valor", "punts", "posicio", "victories", "empats",
            "derrotes", "gols_favor", "gols_contra", "diferencia_gols", "punts_esperats", "diferencia_punts",
            "punts_casa", "punts_fora", "public_mitja", "ocupacio_mitja"]
    t[cols].to_csv(DATA / "equip_temporada.csv", index=False)
    add_team_values(partits, t).to_csv(DATA / "partits.csv", index=False)
    print(f"{len(t)} files equip-temporada")
    print(t[t["posicio"] == 1][["temporada", "equip", "punts", "valor_plantilla_meur", "rang_valor"]].to_string(index=False))


if __name__ == "__main__":
    main()
