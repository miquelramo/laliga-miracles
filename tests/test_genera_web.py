import inspect
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pandas as pd
import pytest

WEB = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WEB / "scripts"))

from genera_web import any_seguent, carpeta_dades, genera, referencia, simula, taula_equips

DATA = carpeta_dades()
pytestmark = pytest.mark.skipif(not (DATA / "partits.csv").is_file(),
                                reason="falten les taules de data/: cal executar abans el procés del README")


@pytest.fixture(scope="module")
def partits():
    return pd.read_csv(DATA / "partits.csv")


@pytest.fixture(scope="module")
def equips():
    return taula_equips(pd.read_csv(DATA / "equip_temporada.csv"))


@pytest.fixture(scope="module")
def ref(partits, equips):
    return referencia(partits, equips)


@pytest.fixture(scope="module")
def sortida(tmp_path_factory):
    web = tmp_path_factory.mktemp("web")
    genera(DATA, web)
    return web


def carrega_dades(js: Path) -> dict:
    """Executa dades.js amb node i torna window.DADES."""
    node = shutil.which("node")
    if node is None:
        pytest.skip("cal node per llegir dades.js")
    codi = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.DADES))"
    out = subprocess.run([node, "-e", codi, str(js)], capture_output=True, check=True, encoding="utf-8")
    return json.loads(out.stdout)


def test_xifres_principals(ref):
    assert ref["correlacio"] == pytest.approx(0.75, abs=.005)
    assert ref["campio_mes_car"] == 6
    assert ref["favorit_global"] == pytest.approx(.564, abs=.0005)
    assert ref["superen"] == 21
    assert ref["miracles"] == 8


def test_girona_2023_24(equips):
    g = equips[(equips["t"] == "2023-24") & (equips["equip"] == "Girona FC")].iloc[0]
    assert (g["valor"], g["rang"], g["punts"], g["pos"]) == (123.5, 13, 81, 3)
    assert g["esperats"] == pytest.approx(59.9)
    assert g["dif"] == pytest.approx(21.1)


def test_any_seguent(equips):
    s = any_seguent(equips)
    assert len(s) == 19
    assert (s["punts_seg"] < s["punts"]).all()
    assert s["punts"].mean() == pytest.approx(72.5, abs=.05)
    assert s["punts_seg"].mean() == pytest.approx(59.0, abs=.05)
    assert s["esperats"].mean() == pytest.approx(59.5, abs=.05)
    assert s["esperats_seg"].mean() == pytest.approx(58.8, abs=.05)
    assert list(s.columns) == ["t", "equip", "rang", "punts", "esperats", "dif",
                               "punts_seg", "esperats_seg", "dif_seg", "miracle", "dubtos"]


def test_simulacio(ref, partits, equips):
    assert ref["prob_girona"] < .01
    assert ref["prob_algun"] == pytest.approx(.48, abs=.03)
    assert simula(partits, equips, n=200) == simula(partits, equips, n=200)
    params = inspect.signature(simula).parameters
    assert (params["n"].default, params["llavor"].default) == (4000, 1)


def test_banda(ref):
    assert ref["banda"]["superen"] == {"p2_5": 17, "p50": 25, "p97_5": 33}
    assert ref["banda"]["desviacio"] == pytest.approx({"p2_5": 6.70, "p50": 7.31, "p97_5": 7.91}, abs=.02)


def test_banda_miracles_i_grans(ref):
    assert ref["banda"]["miracles"] == {"p2_5": 11, "p50": 17, "p97_5": 25}
    assert ref["banda"]["grans"] == {"p2_5": 3, "p50": 7, "p97_5": 12}
    assert ref["grans"] == 13
    assert ref["miracles"] + ref["grans"] == ref["superen"]


def test_simulacio_no_canvia_les_xifres_publicades(ref):
    assert (ref["prob_girona"], ref["prob_algun"]) == (.004, .48225)


def test_miracles(equips):
    s = any_seguent(equips)
    assert list(s.loc[s["miracle"], ["t", "equip"]].itertuples(index=False, name=None)) == [
        ("2012-13", "Reial Societat"), ("2013-14", "Athletic Club"), ("2013-14", "Llevant"),
        ("2016-17", "RCD Espanyol"), ("2016-17", "Alavés"), ("2017-18", "Betis"),
        ("2019-20", "Granada"), ("2023-24", "Girona FC")]


def test_dubtosos(equips, ref):
    s = any_seguent(equips)
    assert list(s.loc[s["dubtos"], ["t", "equip"]].itertuples(index=False, name=None)) == [("2014-15", "Sevilla")]
    assert ref["dubtosos"] == 1
    assert ref["miracles"] == 8


def test_temporades_incompletes(sortida):
    d = carrega_dades(sortida / "js" / "dades.js")
    assert [t["t"] for t in d["temporades"] if t["incompleta"]] == ["2014-15"]
    assert all(isinstance(t["incompleta"], bool) for t in d["temporades"])
    assert {t["t"]: t["favorit"] for t in d["temporades"]}["2016-17"] == pytest.approx(.610, abs=.0005)


def test_temporades(sortida):
    t = {f["t"]: f for f in carrega_dades(sortida / "js" / "dades.js")["temporades"]}
    assert len(t) == 14
    assert t["2012-13"]["bretxa"] == pytest.approx(7.1)
    assert t["2020-21"]["bretxa"] == pytest.approx(4.5)
    assert t["2025-26"]["bretxa"] == pytest.approx(7.5)
    assert min(t, key=lambda k: t[k]["casa"] - t[k]["fora"]) == "2020-21"
    assert t["2020-21"]["casa"] == pytest.approx(1.53, abs=.005)
    assert t["2020-21"]["fora"] == pytest.approx(1.18, abs=.005)


def test_trams_favorit(ref):
    trams = ref["trams_favorit"]
    assert [t["min"] for t in trams] == [0, .4, .5, .6, .7, .8]
    assert sum(t["partits"] for t in trams) == 4800
    assert (trams[5]["partits"], trams[5]["guanyats"]) == (245, 217)
    assert trams[5]["pct"] == pytest.approx(.886, abs=.0005)


def test_tram_favorit_50_60(ref):
    tram = ref["trams_favorit"][2]
    assert tram["partits"] == 1148
    assert tram["pct"] == pytest.approx(.543, abs=.0005)
    assert tram["guanyats"] == 623


def test_partits_publicats(sortida):
    d = carrega_dades(sortida / "js" / "dades.js")
    assert len(d["partits"]) == 5320
    assert len(d["equips"]) == 280
    assert list(d["partits"][0]) == ["t", "data", "local", "visitant", "gl", "gv", "res", "pl", "pe", "pv",
                                     "sorpresa"]
    m = max(d["partits"], key=lambda p: p["sorpresa"])
    assert (m["local"], m["visitant"], m["data"], m["gl"], m["gv"]) == (
        "FC Barcelona", "Alavés", "2016-09-10", 1, 2)
    sense_valor = [(e["t"], e["rang"]) for e in d["equips"] if e["valor"] is None]
    assert sense_valor == [("2014-15", None)] * 2
    assert set(d) == {"equips", "partits", "temporades", "referencia"}


def test_csv_publicats(sortida):
    taules = {n: pd.read_csv(sortida / "dades" / f"{n}.csv") for n in ("partits", "equip_temporada")}
    assert len(taules["partits"]) == 5320
    dic = pd.read_csv(sortida / "dades" / "diccionari_variables.csv", encoding="utf-8-sig")
    for nom, df in taules.items():
        assert not [c for c in df.columns if c.startswith("quota")]
        assert dic.loc[dic["taula"] == nom, "variable"].tolist() == df.columns.tolist()
    assert not dic["variable"].str.startswith("quota").any()
    assert not dic["descripcio"].str.contains("prob_resultat").any()


def test_dades_js_publicat_al_dia(sortida):
    publicat = WEB / "js" / "dades.js"
    assert publicat.stat().st_size < 1_000_000
    assert publicat.read_bytes() == (sortida / "js" / "dades.js").read_bytes()
    for nom in ("partits", "equip_temporada", "diccionari_variables"):
        assert (WEB / "dades" / f"{nom}.csv").read_bytes() == (sortida / "dades" / f"{nom}.csv").read_bytes()
