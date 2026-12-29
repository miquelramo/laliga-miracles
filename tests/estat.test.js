// L'explorador: estat a l'adreça i ordre dels partits
const test = require("node:test");
const assert = require("node:assert");

global.window = {};
require("../js/dades.js");
const Estat = require("../js/estat.js");
const { acumulats, ordena, textContext, resumTrajectoria, superen } = require("../js/explorador.js");
const { format } = require("../js/escenari.js");
const Comu = require("../js/escenes/comu.js");
const girona = require("../js/escenes/girona.js");

const { partits, equips, temporades } = window.DADES;
const equip = (t, nom) => equips.find((e) => e.t === t && e.equip === nom);
const llegeix = (hash) => Estat.llegeix(hash, equips);
const INICIAL = { t: "2019-20", equip: "RCD Espanyol" };
const NO_TROBAT = { ...INICIAL, avis: { tipus: "no-trobat" } };

test("hash buit: RCD Espanyol 2019-20 sense avís", () => {
  assert.deepStrictEqual(llegeix(""), { ...INICIAL, avis: null });
});

test("els enllaços interns no són estat: cap avís", () => {
  for (const hash of ["#explorador", "#metode", "#relat", "#explora", "#t=2019-20"]) {
    assert.deepStrictEqual(llegeix(hash), { ...INICIAL, avis: null }, hash);
  }
});

test("anada i tornada amb «Atlètic de Madrid»", () => {
  const estat = { t: "2014-15", equip: "Atlètic de Madrid" };
  const hash = Estat.escriu(estat);
  assert.strictEqual(hash, "#explora?t=2014-15&c=Atl%C3%A8tic%20de%20Madrid");
  assert.deepStrictEqual(llegeix(hash), { ...estat, avis: null });
});

test("club o temporada inexistents: estat inicial amb avís", () => {
  assert.deepStrictEqual(llegeix("#explora?t=2019-20&c=Cap"), NO_TROBAT);
  assert.deepStrictEqual(llegeix("#explora?t=1999-00&c=Girona%20FC"), NO_TROBAT);
});

test("Girona 2019-20: estat inicial i avís que no hi era", () => {
  assert.deepStrictEqual(llegeix(Estat.escriu({ t: "2019-20", equip: "Girona FC" })),
    { ...INICIAL, avis: { tipus: "no-hi-era", club: "Girona FC" } });
});

test("hash malformat: estat inicial amb avís", () => {
  for (const cua of [
    "", "t=2019-20", "c=Girona%20FC", "t=2023-24&c=%E0%A4%A", "t=%&c=Girona%20FC",
    "t=2023-24&t=2023-24&c=Girona%20FC", "t=2023-24&c=Girona%20FC&c=Betis", "t=2023-24&c=Girona%20FC&x=1",
    "t=2023-24&c=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", "t&c", "constructor=1",
  ]) {
    assert.deepStrictEqual(llegeix("#explora?" + cua), NO_TROBAT, cua);
  }
});

test("acumulats: una sola còpia, la de comu.js", () => {
  assert.strictEqual(girona.acumulats, Comu.acumulats);
  assert.strictEqual(acumulats, Comu.acumulats);
});

test("anada i tornada dels 280 equips-temporada", () => {
  assert.strictEqual(equips.length, 280);
  for (const { t, equip: nom } of equips) {
    assert.deepStrictEqual(llegeix(Estat.escriu({ t, equip: nom })), { t, equip: nom, avis: null }, `${t} ${nom}`);
  }
});

test("canvi de temporada: el club que hi era es conserva", () => {
  assert.deepStrictEqual(Estat.canviaTemporada("2022-23", "RCD Espanyol", equips),
    { t: "2022-23", equip: "RCD Espanyol", avis: null });
});

test("canvi de temporada sense el club: el de més diferència d'aquell any i avís", () => {
  for (const { t } of temporades) {
    const millor = equips.filter((e) => e.t === t).sort((a, b) => b.dif - a.dif)[0];
    assert.deepStrictEqual(Estat.canviaTemporada(t, "Cap", equips),
      { t, equip: millor.equip, avis: { tipus: "canvi-temporada", club: "Cap", altre: millor.equip } });
  }
  assert.strictEqual(Estat.canviaTemporada("2023-24", "RCD Espanyol", equips).equip, "Girona FC");
});

test("rang per valor: si falten valors, es diu entre quants", () => {
  const text = (t, nom) => textContext(equip(t, nom), window.DADES);
  assert.match(text("2014-15", "Sevilla"), /6è entre els 18 amb valor/);
  assert.match(text("2019-20", "RCD Espanyol"), /20è a la classificació i 11è per valor de plantilla\./);
  assert.doesNotMatch(text("2014-15", "Atlètic de Madrid"), /per valor|amb valor/);
});

test("el resum de la trajectòria diu els mateixos esperats que el marcador", () => {
  for (const e of equips) {
    const resum = resumTrajectoria(e, format);
    assert.ok(resum.includes(`${format(e.esperats, 1)} esperats`), resum);
  }
});

test("els negatius s'escriuen amb el signe menys", () => {
  assert.strictEqual(format(-17.8, 1), "\u221217,8");
  assert.strictEqual(format(-1234), "\u22121.234");
});

test("ordre per data i per sorpresa, sense tocar la sèrie", () => {
  const serie = acumulats(partits, "RCD Espanyol", "2019-20");
  assert.strictEqual(serie.length, 38);
  const dates = (files) => files.map((d) => d.data);
  assert.deepStrictEqual(dates(ordena(serie, "data", "ascending")), dates(serie));
  assert.deepStrictEqual(dates(ordena(serie, "data", "descending")), dates(serie).reverse());
  const mes = ordena(serie, "sorpresa", "descending").map((d) => d.sorpresa);
  assert.deepStrictEqual(mes, serie.map((d) => d.sorpresa).sort((a, b) => b - a));
  assert.deepStrictEqual(ordena(serie, "sorpresa", "ascending").map((d) => d.sorpresa), [...mes].reverse());
  assert.deepStrictEqual(dates(serie), [...dates(serie)].sort());
});

test("els 21 que superen l'expectativa, de més a menys, amb miracles i cas dubtós", () => {
  const llista = superen(window.DADES);
  assert.strictEqual(llista.length, window.DADES.referencia.superen);
  assert.deepStrictEqual(llista.map((e) => e.dif), llista.map((e) => e.dif).sort((a, b) => b - a));
  assert.ok(llista.every((e) => e.dif >= 10));
  assert.strictEqual(llista[0].equip, "Girona FC");
  assert.strictEqual(llista.filter((e) => e.tipus === "miracle").length, window.DADES.referencia.miracles);
  assert.deepStrictEqual(llista.filter((e) => e.tipus === "dubtos").map((e) => `${e.equip} ${e.t}`), ["Sevilla 2014-15"]);
});
