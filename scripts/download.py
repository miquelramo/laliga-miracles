"""Descarrega les dades originals de la pràctica.

- football-data.co.uk: un CSV per temporada de Primera divisió (SP1), 2012-13 a 2025-26.
- Transfermarkt Datasets (dcaribou): zip amb totes les taules, se'n guarden les que fem servir.
Cada font va a la seva carpeta dins de data/raw/.
"""
import gzip
import io
import shutil
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = {"User-Agent": "Mozilla/5.0"}
FD_URL = "https://www.football-data.co.uk/mmz4281/{code}/SP1.csv"
TM_URL = "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/transfermarkt-datasets.zip"
TM_TABLES = {"games", "clubs", "appearances", "player_valuations", "competitions", "club_games", "players"}


def season_codes(first: int = 2012, last: int = 2025) -> list[str]:
    """Codis de temporada de football-data: 2012 -> '1213'."""
    return [f"{y % 100:02d}{(y + 1) % 100:02d}" for y in range(first, last + 1)]


def fetch(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
        return r.read()


def main():
    fd = RAW / "football_data"
    fd.mkdir(parents=True, exist_ok=True)
    for code in season_codes():
        (fd / f"SP1_{code}.csv").write_bytes(fetch(FD_URL.format(code=code)))
        print("football-data", code)

    tm = RAW / "transfermarkt"
    tm.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(io.BytesIO(fetch(TM_URL))) as z:
        for name in z.namelist():
            base = Path(name).name
            stem = base.split(".")[0]
            if stem not in TM_TABLES:
                continue
            with z.open(name) as src, open(tm / f"{stem}.csv", "wb") as dst:
                shutil.copyfileobj(gzip.GzipFile(fileobj=src) if base.endswith(".gz") else src, dst)
            print("transfermarkt", stem)


if __name__ == "__main__":
    main()
