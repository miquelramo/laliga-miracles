// El que diu el panell de cada escena: es carreguen les escenes amb un controlador i un DOM de mentida
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

global.window = {};
require("../js/dades.js");
global.DADES = window.DADES;
global.d3 = require("../js/vendor/d3.v7.min.js");
const { format } = require("../js/escenari.js");

const escenes = {};
global.Escenes = { format, registra: (id, e) => { escenes[id] = e; }, refresca() {} };
global.Comu = require("../js/escenes/comu.js");

const elements = [];
const element = () => {
  const el = { value: "", setAttribute() {}, append() {}, replaceChildren() {},
    addEventListener(tipus, fn) { el.avisa = fn; } };
  elements.push(el);
  return el;
};
global.document = { createElement: element, querySelectorAll: () => [element(), element(), element()] };
require("../js/escenes/plantilla.js");
require("../js/escenes/favorit.js");
require("../js/escenes/sorpreses.js");

// Qualsevol crida sobre una selecció torna la mateixa selecció
const seleccio = new Proxy({}, { get: (_, nom) => (nom === "then" ? undefined : () => seleccio) });
function panell(pas) {
  const dit = {};
  const ctx = { animat: false, punts: seleccio, etiquetes: seleccio, peu: { text: (t) => { dit.peu = t; } },
    marcador: (xifres) => { dit.xifres = xifres; } };
  escenes.plantilla.actualitza(ctx, pas);
  return { ...dit, marcador: dit.xifres.map((x) => `${x.etiqueta}: ${x.valor}${x.destacat ? " *" : ""}`) };
}

// La resposta (6 campions amb la plantilla més valuosa) no es pot dir abans de revelar la predicció
const RESPOSTA = /més valuos\S*\D{0,20}\b6\b|\b6\b[^.]{0,40}més valuos|campions?\D{0,20}\b6\b/i;

test("plantilla: ni el resum, ni la taula, ni els passos 1-3 no diuen la resposta de la predicció", () => {
  const { resum, taula } = escenes.plantilla;
  assert.doesNotMatch(resum(), RESPOSTA);
  assert.doesNotMatch(taula().capcalera.join(" "), /campi/i);
  for (const pas of [0, 1, 2]) {
    const { marcador, peu } = panell(pas);
    assert.doesNotMatch(marcador.join(" · "), RESPOSTA);
    assert.doesNotMatch(peu, RESPOSTA);
  }
});

test("plantilla: el marcador acompanya el text de cada pas", () => {
  assert.deepStrictEqual(panell(0).marcador, ["Valor: 124 M€", "Rang per valor: 13è *", "Punts: 81", "Posició: 3r"]);
  assert.deepStrictEqual(panell(1).marcador,
    ["Per valor: 13è", "Per punts esperats: 6è", "Classificació: 3r *", "Punts: 81"]);
  assert.deepStrictEqual(panell(2).marcador,
    ["Equips-temporada: 278", "Temporades: 14", "Correlació: 0,75 *", "Punts del Girona: 81"]);
  assert.deepStrictEqual(panell(3).marcador,
    ["Campions: 14", "Els més valuosos: 6 *", "Altres: 8", "Fora del top 3 per valor: 0"]);
});

// El panell de «favorit» (que diu el 56 %) el controlador l'amaga sencer mentre la predicció va al davant
test("favorit: la predicció va abans de tots els trams de la secció", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const seccio = html.slice(html.indexOf('data-escena="favorit"'), html.indexOf('data-escena="sorpreses"'));
  assert.ok(seccio.indexOf('class="prediccio"') > 0);
  assert.ok(seccio.indexOf('class="prediccio"') < seccio.indexOf('class="tram"'));
});

test("sorpreses: el resum diu que el club triat és el de la llista", () => {
  const select = elements.find((el) => el.avisa);
  select.value = "Girona FC";
  select.avisa();
  const resum = escenes.sorpreses.resum();
  assert.match(resum, /A la llista, el més inesperat \(Girona FC\): Madrid 1–2 Girona, 17\/2\/2019/);
  assert.doesNotMatch(resum, /:[^.]*:/);
  select.value = "";
  select.avisa();
  assert.doesNotMatch(escenes.sorpreses.resum(), /A la llista/);
});

test("el gràfic sense transició interromp la que hi hagi en marxa", () => {
  let interrompuda = false;
  const s = { interrupt() { interrompuda = true; return s; } };
  assert.strictEqual(Comu.mou({ anima: false }, s), s);
  assert.ok(interrompuda);
});

test("els punts en repòs i atenuats arriben a 3:1 sobre el fons", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "estils.css"), "utf8");
  const lluminositat = (nom) => {
    const hex = css.match(new RegExp(`--${nom}:\\s*#([0-9a-f]{6})`))[1];
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
    return .2126 * r + .7152 * g + .0722 * b;
  };
  for (const nom of ["marca", "marca-fosca"]) {
    assert.ok((lluminositat(nom) + .05) / (lluminositat("fons") + .05) >= 3, nom);
  }
});
