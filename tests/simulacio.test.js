const test = require("node:test");
const assert = require("node:assert");

global.window = {};
require("../js/dades.js");
const Simulacio = require("../js/simulacio.js");

const { partits, equips } = window.DADES;
const partit = { t: "x", local: "A", visitant: "B", pl: .5, pe: .3, pv: .2 };

test("280 equips-temporada", () => {
  const s = Simulacio.temporades(partits, Simulacio.llavor(1));
  assert.strictEqual(s.length, 280);
  assert.deepStrictEqual(Object.keys(s[0]), ["t", "equip", "dif"]);
});

test("amb un aleatori constant 0 tots els locals guanyen", () => {
  const punts = new Map();
  for (const p of partits) {
    const local = p.t + "|" + p.local;
    const fora = p.t + "|" + p.visitant;
    const a = punts.get(local) ?? { punts: 0, esperats: 0 };
    const b = punts.get(fora) ?? { punts: 0, esperats: 0 };
    punts.set(local, { punts: a.punts + 3, esperats: a.esperats + 3 * p.pl + p.pe });
    punts.set(fora, { punts: b.punts, esperats: b.esperats + 3 * p.pv + p.pe });
  }
  for (const { t, equip, dif } of Simulacio.temporades(partits, () => 0)) {
    const e = punts.get(t + "|" + equip);
    assert.ok(Math.abs(dif - (e.punts - e.esperats)) < .06, `${t} ${equip}`);
  }
});

test("cada partit reparteix 3 punts, o 2 si hi ha empat", () => {
  // Esperats: 1,8 el local i 0,9 el visitant
  const difs = (u) => Simulacio.temporades([partit], () => u).map((e) => e.dif);
  assert.deepStrictEqual(difs(0), [1.2, -.9]);
  assert.deepStrictEqual(difs(.6), [-.8, .1]);
  assert.deepStrictEqual(difs(.9), [-1.8, 2.1]);
});

test("mateixa seqüència, mateix resultat", () => {
  const una = () => Simulacio.temporades(partits, Simulacio.llavor(7));
  assert.deepStrictEqual(una(), una());
  assert.notDeepStrictEqual(una(), Simulacio.temporades(partits, Simulacio.llavor(8)));
});

test("en 300 simulacions surten les xifres de referència", () => {
  const girona = equips.find((e) => e.t === "2023-24" && e.equip === "Girona FC").dif;
  const aleatori = Simulacio.llavor(2024);
  const N = 300;
  let superen = 0;
  let algun = 0;
  for (let i = 0; i < N; i++) {
    const s = Simulacio.temporades(partits, aleatori);
    superen += s.filter((e) => e.dif >= 10).length;
    algun += s.some((e) => e.dif >= girona);
  }
  assert.ok(superen / N >= 23 && superen / N <= 27, `mitjana ${superen / N}`);
  assert.ok(algun / N >= .38 && algun / N <= .58, `proporció ${algun / N}`);
});

test("no modifica les dades", () => {
  const abans = JSON.stringify(window.DADES);
  Simulacio.temporades(window.DADES.partits, Math.random);
  assert.strictEqual(JSON.stringify(window.DADES), abans);
});
