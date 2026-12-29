const test = require("node:test");
const assert = require("node:assert");

global.window = {};
require("../js/dades.js");
const { acumulats } = require("../js/escenes/girona.js");
const { rangEsperat, campions } = require("../js/escenes/plantilla.js");
const { intervals } = require("../js/escenes/favorit.js");
const { topSorpreses, perdGranACasa, probabilitat } = require("../js/escenes/sorpreses.js");

const { partits, equips, referencia } = window.DADES;

test("girona: punts i esperats acumulats partit a partit", () => {
  const a = acumulats(partits, "Girona FC", "2023-24");
  assert.strictEqual(a.length, 38);
  assert.deepStrictEqual([7, 19, 24, 38].map((n) => a[n - 1].punts), [19, 48, 56, 81]);
  assert.strictEqual(a[6].esperats.toFixed(1), "9.8");
  assert.strictEqual(a[37].esperats.toFixed(1), "59.9");
  // El Bernabéu: el resultat es dona en l'ordre local-visitant
  const { rival, casa, gl, gv, res } = a[23];
  assert.deepStrictEqual({ rival, casa, gl, gv, res },
    { rival: "Reial Madrid", casa: false, gl: 4, gv: 0, res: "D" });
});

test("plantilla: rang per punts esperats", () => {
  assert.strictEqual(rangEsperat(equips, "Girona FC", "2023-24"), 6);
  assert.strictEqual(rangEsperat(equips, "Reial Madrid", "2023-24"), 1);
});

test("plantilla: 14 campions, 6 amb la plantilla més valuosa", () => {
  const c = campions(equips);
  assert.strictEqual(c.length, 14);
  assert.strictEqual(c.filter((e) => e.rang === 1).length, referencia.campio_mes_car);
  assert.strictEqual(referencia.campio_mes_car, 6);
});

test("favorit: l'interval de cada tram queda dins dels seus límits", () => {
  const v = intervals(partits, referencia.trams_favorit);
  assert.strictEqual(v.length, 6);
  v.forEach(({ de, a }, i) => {
    const t = referencia.trams_favorit[i];
    assert.ok(de >= t.min && a <= t.max && de < a);
  });
  assert.deepStrictEqual([v[2].de, v[2].a], [.5, .6]);
});

test("sorpreses: les 10 més altes, 9 amb Barça o Madrid perdent a casa", () => {
  const top = topSorpreses(partits, 10);
  assert.strictEqual(top.length, 10);
  assert.ok(top.every((m, i) => !i || top[i - 1].sorpresa >= m.sorpresa));
  assert.deepStrictEqual([top[0].data, top[0].local, top[0].visitant], ["2016-09-10", "FC Barcelona", "Alavés"]);
  assert.strictEqual((probabilitat(top[0]) * 100).toFixed(1), "2.9");
  assert.strictEqual(top.filter(perdGranACasa).length, 9);
});

test("sorpreses: les d'un club són només partits seus", () => {
  const top = topSorpreses(partits, 10, "Girona FC");
  assert.strictEqual(top.length, 10);
  assert.ok(top.every((m) => m.local === "Girona FC" || m.visitant === "Girona FC"));
});
