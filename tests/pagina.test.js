const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

global.window = {};
require("../js/dades.js");
const { format } = require("../js/escenari.js");

const ref = window.DADES.referencia;
const html = () => fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("format català", () => {
  assert.strictEqual(format(59.94, 1), "59,9");
  assert.strictEqual(format(5320), "5.320");
  assert.strictEqual(format(0.748, 2), "0,75");
});

// Sense JavaScript es llegeix el valor escrit a l'HTML: ha de ser el mateix que el de DADES
test("les xifres escrites a l'HTML coincideixen amb DADES", () => {
  const esperat = { correlacio: format(ref.correlacio, 2), prob_algun: format(ref.prob_algun * 100) };
  const trobades = [...html().matchAll(/data-xifra="(\w+)">([^<]*)</g)];
  assert.deepStrictEqual(trobades.map((m) => m[1]).sort(), ["correlacio", "prob_algun"]);
  for (const [, nom, valor] of trobades) assert.strictEqual(valor, esperat[nom]);
});

test("les respostes de les prediccions coincideixen amb DADES", () => {
  const text = html().replace(/<[^>]+>/g, "");
  assert.match(text, new RegExp(`${ref.campio_mes_car} de 14\\.`));
  assert.match(text, new RegExp(`${format(ref.favorit_global * 100)}\\. En gairebé`));
});

test("la pàgina no fa peticions externes i només carrega fitxers que existeixen", () => {
  const fitxers = [...html().matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .filter((f) => !f.startsWith("data:")); // la icona va escrita a la pàgina
  assert.match(html(), /<link rel="icon" href="data:/);
  assert.ok(fitxers.length >= 7);
  for (const f of fitxers) assert.ok(fs.existsSync(path.join(__dirname, "..", f)), f);
});

test("la descripció i l'avís sense JavaScript no diuen cap resposta", () => {
  const descripcio = html().match(/<meta name="description" content="([^"]+)">/)[1];
  const avis = html().match(/<noscript>([\s\S]*?)<\/noscript>/)[1];
  assert.doesNotMatch(descripcio, /\d/);
  assert.match(avis, /JavaScript/);
  assert.doesNotMatch(avis, /\d/);
});

test("mètode: enllaços a les dues fonts i a les taules publicades", () => {
  const metode = html().match(/<section id="metode"[\s\S]*?<\/section>/)[0];
  const enllacos = [...metode.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepStrictEqual(enllacos, ["https://www.football-data.co.uk/", "https://github.com/dcaribou/transfermarkt-datasets",
    "dades/partits.csv", "dades/equip_temporada.csv", "dades/diccionari_variables.csv"]);
  for (const f of enllacos.slice(2)) assert.ok(fs.existsSync(path.join(__dirname, "..", f)), f);
});
