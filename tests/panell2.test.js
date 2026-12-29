// El que diuen els panells de les escenes 5 a 7, amb un controlador i un DOM de mentida
const test = require("node:test");
const assert = require("node:assert");

global.window = {};
require("../js/dades.js");
global.DADES = window.DADES;
global.d3 = require("../js/vendor/d3.v7.min.js");
const { format } = require("../js/escenari.js");

const escenes = {};
global.Escenes = { format, registra: (id, e) => { escenes[id] = e; }, refresca() {} };
global.Comu = require("../js/escenes/comu.js");
global.Simulacio = require("../js/simulacio.js");

// Els elements creats per les escenes: es guarden per prémer el botó i llegir el que escriuen
const elements = [];
const element = () => {
  const el = { value: "", textContent: "", setAttribute(nom, v) { el[nom] = v; }, append() {}, replaceChildren() {},
    removeAttribute() {}, after() {}, addEventListener(_, fn) { el.avisa = fn; } };
  elements.push(el);
  return el;
};
global.document = { createElement: element, querySelector: element,
  querySelectorAll: () => [element(), element(), element(), element(), element()] };

require("../js/escenes/canvis.js");
require("../js/escenes/miracles.js");
const { casos } = require("../js/escenes/seguent.js");
require("../js/escenes/seguent.js");

// Qualsevol crida sobre una selecció torna la mateixa selecció
const seleccio = new Proxy(function () {}, {
  get: (_, nom) => (nom === "0" || nom === "1" ? seleccio : nom === "then" ? undefined : nom === Symbol.toPrimitive ? () => 0 : () => seleccio),
  apply: () => seleccio,
});
// ctx de mentida: les seleccions i escales que demani l'escena no fan res
function panell(id, pas) {
  const dit = {};
  const base = { animat: false, peu: { text: (t) => { dit.peu = t; } }, marcador: (x) => { dit.xifres = x; } };
  const ctx = new Proxy(base, { get: (o, nom) => (nom in o ? o[nom] : seleccio) });
  escenes[id].actualitza(ctx, pas);
  return { peu: dit.peu, marcador: dit.xifres.map((x) => `${x.etiqueta}: ${x.valor}`) };
}

const RESPOSTA = /48\s*%|0,48|probabilitat/i;
const textos = (id, passos) => passos.map((pas) => JSON.stringify(panell(id, pas))).join(" ");

// Ha d'anar abans de la prova que prem el botó
test("miracles: la primera mostra és típica", () => {
  assert.match(panell("miracles", 1).marcador[1], /: 25$/);
  assert.match(panell("miracles", 1).peu, /triada per típica \(25 amb \+10, com la mediana\)/);
});

test("miracles: al pas 0 no es diu res de la simulació", () => {
  const { marcador, peu } = panell("miracles", 0);
  assert.deepStrictEqual(marcador.slice(2), ["A la simulació: —", "Màxim: —"]);
  assert.match(peu, /^Cercles:/);
  assert.doesNotMatch(peu, /simulaci|mostra/);
});

test("miracles: res del panell no diu la resposta de la predicció", () => {
  const { resum, taula } = escenes.miracles;
  assert.doesNotMatch(resum(), RESPOSTA);
  assert.doesNotMatch(resum(), /\b48\b/);
  assert.doesNotMatch(JSON.stringify(taula().capcalera), RESPOSTA);
  assert.doesNotMatch(textos("miracles", [0, 1, 2]), RESPOSTA);
  assert.doesNotMatch(textos("miracles", [0, 1, 2]), /\b48\b/);
  const boto = elements.find((el) => el.avisa && el.role === undefined);
  boto.avisa();
  const estat = elements.find((el) => el.role === "status");
  assert.match(estat.textContent, /Mostra nova/);
  assert.doesNotMatch(estat.textContent, RESPOSTA);
});

test("miracles: el marcador comença amb les etiquetes del text i acompanya cada pas", () => {
  const etiquetes = (pas) => panell("miracles", pas).marcador.map((t) => t.split(":")[0]);
  assert.deepStrictEqual(etiquetes(0), ["Diferència", "Equips amb +10 o més", "A la simulació", "Màxim"]);
  assert.match(panell("miracles", 0).marcador[0], /\+21,1/);
  assert.match(panell("miracles", 0).marcador[1], /: 21$/);
  assert.match(panell("miracles", 2).marcador.join(" "), /A la realitat: 21 .*25 /);
});

test("canvis: marcador per pas i dada incompleta explicada", () => {
  assert.deepStrictEqual(panell("canvis", 0).marcador,
    ["Temporada: 2025-26", "Distància de valor: 7,5×", "Punts a casa: 1,71", "Punts a fora: 1,04"]);
  assert.match(panell("canvis", 1).marcador.join(" "), /14\/14/);
  assert.deepStrictEqual(panell("canvis", 2).marcador,
    ["Temporada: 2020-21", "Distància de valor: 4,5×", "Punts a casa: 1,53", "Punts a fora: 1,18"]);
  for (const pas of [0, 1, 2]) assert.match(panell("canvis", pas).peu, /2014-15.*incompleta/);
});

test("seguent: 19 casos, tots baixen, i els miracles i el dubtós surten de les dades", () => {
  const c = casos(window.DADES);
  assert.strictEqual(c.seguits.length, 19);
  assert.ok(c.seguits.every((d) => d.punts_seg < d.punts));
  assert.strictEqual(c.seguits.filter((d) => d.miracle).length, window.DADES.referencia.miracles);
  assert.strictEqual(c.seguits.filter((d) => d.dubtos).length, 1);
  assert.strictEqual(c.pendents.length, 2);
  assert.deepStrictEqual(panell("seguent", 0).marcador, ["Punts, any de la gesta: 72,5", "Punts, any següent: 59,0",
    "Esperats, any de la gesta: 59,5", "Esperats, any següent: 58,8"]);
  assert.match(panell("seguent", 2).marcador.join(" "), /81 .*41 .*59,9 .*52,3/);
  assert.match(panell("seguent", 3).peu, /Sevilla 2014-15/);
  assert.strictEqual(escenes.seguent.taula().files.length, 2 + 21);
});

test("seguent: el pas 5 compara reals i simulació, al marcador, la taula i el resum", () => {
  assert.deepStrictEqual(panell("seguent", 4).marcador,
    ["Miracles reals: 8", "A la simulació: 17", "Grans, reals: 13", "Grans, a la simulació: 7"]);
  const { capcalera, files } = escenes.seguent.taula();
  assert.ok(files.every((fila) => fila.length === capcalera.length));
  assert.deepStrictEqual(files.slice(0, 2).map((fila) => fila.slice(-2)), [[8, "17 (entre 11 i 25)"], [13, "7 (entre 3 i 12)"]]);
  assert.match(escenes.seguent.resum(), /8 .*17.*13 .*7/);
});

test("seguent: les etiquetes d'un mateix costat no es trepitgen", () => {
  const { separa } = require("../js/escenes/seguent.js");
  const y = separa([{ y: 50 }, { y: 52 }, { y: 53 }], 15, 10, 100).map((d) => d.y);
  assert.ok(y[1] - y[0] >= 15 && y[2] - y[1] >= 15);
  const baix = separa([{ y: 99 }, { y: 100 }], 15, 10, 100).map((d) => d.y);
  assert.deepStrictEqual(baix, [85, 100]);
});

test("miracles: la taula compta per intervals els reals i la mostra, i canvia en clicar", () => {
  const intervals = () => escenes.miracles.taula().files.filter((fila) => fila[1] !== "—");
  const suma = (i) => intervals().reduce((total, fila) => total + fila[i], 0);
  assert.strictEqual(escenes.miracles.taula().files.length, intervals().length + 280);
  assert.strictEqual(suma(1), 280);
  assert.strictEqual(suma(2), 280);
  const boto = elements.find((el) => el.avisa && el.role === undefined);
  const abans = JSON.stringify(intervals());
  boto.avisa();
  assert.notStrictEqual(JSON.stringify(intervals()), abans);
  assert.doesNotMatch(panell("miracles", 1).peu, /típica|mediana/);
});

test("miracles: una mostra fora del regle s'assenyala", () => {
  const { foraDeRegle } = require("../js/escenes/miracles.js");
  assert.deepStrictEqual([9, 10, 40, 41].map(foraDeRegle), ["< 10", "", "", "> 40"]);
});

test("canvis: la dada incompleta és només la de la distància de valor", () => {
  for (const pas of [0, 1, 2]) {
    const { peu } = panell("canvis", pas);
    assert.match(peu, /[Dd]istància[^.]*2014-15[^.]*incompleta/);
    assert.match(peu, /no (des de|comença a) (0|zero)/);
  }
  assert.match(escenes.canvis.resum(), /distància de valor de 2014-15 és incompleta/);
});

test("seguent: el dubtós continua buit quan es marca", () => {
  const { classeMarca } = require("../js/escenes/seguent.js");
  const sevilla = casos(window.DADES).seguits.find((d) => d.dubtos);
  assert.strictEqual(classeMarca(sevilla, 3, { marcat: true }), "campio buit");
  assert.strictEqual(classeMarca(sevilla, 3, {}), "campio buit");
});

test("seguent: la línia marcada és discontínua als passos de la mitjana", () => {
  const { classeLinia } = require("../js/escenes/seguent.js");
  for (const pas of [0, 1]) assert.strictEqual(classeLinia(pas, { marcat: true }), "triat-linia discontinua");
  assert.strictEqual(classeLinia(3, { marcat: true }), "triat-linia");
});

test("seguent: en marcar un cas el peu conserva la llegenda", () => {
  const select = elements.filter((el) => el.avisa && el.role === undefined).at(-1);
  const sense = [0, 1, 2, 3].map((pas) => panell("seguent", pas).peu);
  select.value = "2014-15 · Sevilla";
  select.avisa();
  sense.forEach((llegenda, pas) => {
    const { peu } = panell("seguent", pas);
    assert.ok(peu.startsWith(llegenda), peu);
    assert.match(peu, /Sevilla 2014-15, /);
  });
  // El pas de la comparació no canvia amb la tria
  const { peu } = panell("seguent", 4);
  assert.doesNotMatch(peu, /Marcat/);
  select.value = "";
  select.avisa();
  assert.strictEqual(panell("seguent", 4).peu, peu);
});

test("seguent: la llegenda del Girona distingeix punts i esperats", () => {
  assert.strictEqual(panell("seguent", 2).peu, "Ambre: punts del Girona. Blanca discontínua: els esperats.");
});

test("miracles: el resum explica l'ordre de la taula", () => {
  assert.match(escenes.miracles.resum(), /Primer, 10 intervals \(reals i mostra\); després, els 280 equips\.$/);
  assert.strictEqual(escenes.miracles.taula().files.filter((fila) => fila[1] !== "—").length, 10);
});
