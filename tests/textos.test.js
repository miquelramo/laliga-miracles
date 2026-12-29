// Les xifres escrites a index.html es tornen a calcular des de js/dades.js. Cada comprovació construeix la frase
// sencera: falla tant si canvia el text com si canvia la dada.
// No es recalculen prob_algun, prob_girona, la banda ni les 4.000 repeticions (surten de genera_web.py).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

global.window = {};
require("../js/dades.js");
const { format: f } = require("../js/escenari.js");
const { acumulats } = require("../js/escenes/comu.js");
const { equips, partits, temporades, referencia: ref } = window.DADES;

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
// El text visible, sense etiquetes: les de dins d'una frase no hi deixen espai
const text = html
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/<\/?(span|strong|a)\b[^>]*>/g, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ");
const diu = (...frases) => {
  for (const frase of frases) assert.ok(text.includes(frase), `index.html no diu: «${frase}»`);
};

const equip = (t, nom) => equips.find((e) => e.t === t && e.equip === nom);
const girona = equip("2023-24", "Girona FC");
const serie = acumulats(partits, "Girona FC", "2023-24");
const supera = equips.filter((e) => e.dif >= 10);
const ordinal = (n) => n + (["r", "n", "r", "t"][n - 1] ?? "è");
const rangEsperat = 1 + equips.filter((e) => e.t === "2023-24" && e.esperats > girona.esperats).length;
const mitjana = (llista, camp) => llista.reduce((s, x) => s + x[camp], 0) / llista.length;
const NOMBRES = { 2: "Dos", 8: "Vuit", 9: "9", 10: "deu" };

test("portada: 81 punts, 59,9 esperats, 13è per valor i 3r al final", () => {
  assert.strictEqual(girona.pos, 3);
  // El títol surt dues vegades: a la pestanya i a la portada
  for (const marca of ["title", "h1"]) {
    assert.strictEqual(html.match(new RegExp(`<${marca}>(.*?)</${marca}>`))[1],
      `El ${ordinal(girona.rang)} més car va acabar ${ordinal(girona.pos)}`);
  }
  diu(    `El ${ordinal(girona.rang)} valor de mercat de plantilla de Primera i, al final, la tercera plaça.`,
    `${girona.punts} punts que va fer`, `${f(girona.esperats, 1)} punts que s'esperaven`);
});

test("escena del Girona: 7 partits, mig camí, Bernabéu i +21,1", () => {
  assert.ok(serie[6].esperats < 10);
  const mig = serie[18].punts - serie[18].esperats;
  assert.ok(mig >= 18 && mig < 20, `«gairebé 20»: ${mig}`);
  const bernabeu = serie.find((d) => d.data === "2024-02-10");
  assert.deepStrictEqual([bernabeu.local, bernabeu.gl, bernabeu.gv], ["Reial Madrid", 4, 0]);
  assert.strictEqual(girona.dif, Math.max(...equips.map((e) => e.dif)));
  diu(`Set partits, ${serie[6].punts} punts.`, "Se n'esperaven menys de deu.",
    `${serie[18].punts} punts a mig camí.`, "gairebé 20 més dels esperats",
    "Perd 4 a 0 el 10 de febrer.", `${girona.punts} punts i tercera plaça.`,
    `Són ${f(girona.dif, 1)} punts més dels esperats, la diferència més gran de les ${temporades.length} temporades.`);
});

test("plantilla: 999 i 124 M€, 13è, 6è, 3r, correlació i 6 campions de 14", () => {
  const campions = equips.filter((e) => e.pos === 1);
  assert.ok(campions.every((e) => e.rang <= 3));
  const msCars = campions.filter((e) => e.rang === 1).length;
  assert.strictEqual(msCars, ref.campio_mes_car);
  diu(`El Reial Madrid valia ${f(equip("2023-24", "Reial Madrid").valor)} milions d'euros; el Girona, ${f(girona.valor)}.`,
    `Per valor, el Girona era el ${ordinal(girona.rang)}. Per punts esperats partit a partit, el ${ordinal(rangEsperat)}`,
    `Va acabar ${ordinal(girona.pos)}.`, `(correlació de ${f(ref.correlacio, 2)})`,
    `${msCars} de ${campions.length}.`, "Cap no era fora dels tres primers per valor.");
});

test("favorit: 56, 54 %, 28 de 245 i del 51 % al 61 %", () => {
  const amb = partits.filter((p) => Math.abs(p.pl - p.pv) >= 0.05 - 1e-9);
  const guanya = (p) => (p.pl > p.pv ? p.res === "L" : p.res === "V");
  const pct = (llista) => f((llista.filter(guanya).length / llista.length) * 100);
  const tram = (a, b) => amb.filter((p) => Math.max(p.pl, p.pv) >= a && Math.max(p.pl, p.pv) < b);
  const forts = ref.trams_favorit.find((t) => t.min === 0.8);
  const anys = [...temporades].sort((a, b) => a.favorit - b.favorit);
  const [pitjor, millor] = [anys[0], anys[anys.length - 1]];
  diu(`${f(ref.favorit_global * 100)}. En gairebé la meitat`,
    `entre un 50 i un 60 %, guanya el ${f(ref.trams_favorit[2].pct * 100)} %.`,
    `més d'un 80 % de probabilitat, van deixar escapar la victòria ${forts.partits - forts.guanyats} vegades de ${forts.partits}.`,
    `del ${f(pitjor.favorit * 100)} % (${pitjor.t}) al ${f(millor.favorit * 100)} % (${millor.t})`);
  // Les probabilitats publicades estan arrodonides: el recompte des dels partits ha de donar el mateix percentatge
  assert.strictEqual(pct(amb), f(ref.favorit_global * 100));
  assert.strictEqual(pct(tram(0.5, 0.6)), f(ref.trams_favorit[2].pct * 100));
});

test("sorpreses: 5.320 partits, Barça 1-2 Alavés (2,9 %) i 9 de 10", () => {
  const top = [...partits].sort((a, b) => b.sorpresa - a.sorpresa).slice(0, 10);
  const p = top[0];
  assert.deepStrictEqual([p.data, p.local, p.gl, p.gv, p.visitant], ["2016-09-10", "FC Barcelona", 1, 2, "Alavés"]);
  const grans = top.filter((x) => ["FC Barcelona", "Reial Madrid"].includes(x.local) && x.res === "V").length;
  diu(`Cada punt és un dels ${f(partits.length)} partits.`, `Són ${f(partits.length)} partits de ${temporades.length} temporades`,
    "Barça 1, Alavés 2.", "El 10 de setembre de 2016", `un ${f(2 ** -p.sorpresa * 100, 1)} %.`,
    `En ${grans} dels 10 resultats més inesperats`);
});

test("canvis: distància 7,1, 4,5 i 7,5; a casa sempre més; 2020-21 el mínim", () => {
  const any = (t) => temporades.find((d) => d.t === t);
  const minim = temporades.reduce((a, b) => (b.casa - b.fora < a.casa - a.fora ? b : a));
  assert.strictEqual(minim.t, "2020-21");
  assert.strictEqual(any("2020-21").bretxa, Math.min(...temporades.map((t) => t.bretxa)));
  assert.ok(temporades.every((t) => t.casa > t.fora));
  diu(`valien ${f(any("2012-13").bretxa, 1)} vegades la mediana el 2012-13, ${f(any("2020-21").bretxa, 1)} el 2020-21 i ${f(any("2025-26").bretxa, 1)} el 2025-26.`,
    `En totes ${temporades.length} temporades`, `El ${minim.t} l'avantatge de jugar a casa va ser el més petit.`);
});

test("miracles: 280 equips, 21 amb +10, 48 %, 0,4 %, 25 i franja 17-33", () => {
  assert.strictEqual(supera.length, ref.superen);
  assert.deepStrictEqual(equips.filter((e) => e.dif >= 20), [girona]);
  const b = ref.banda.superen;
  diu(`${equips.length} en total.`, "Cap altre equip no arriba a +20.",
    `En total, ${supera.length} equips van superar l'expectativa en 10 punts o més.`,
    `que algun equip arribi a +${Math.floor(girona.dif)}?`, `${f(ref.prob_algun * 100)} %. Gairebé una de cada dues`,
    `només un ${f(ref.prob_girona * 100, 1)} %.`,
    `${b.p50} equips superen l'expectativa en 10 punts o més, gairebé sempre entre ${Math.floor(b.p2_5)} i ${Math.ceil(b.p97_5)}. A la realitat, ${supera.length}.`,
    "Quants superarien l'expectativa per atzar?", "L'atzar en faria una quantitat semblant.");
  assert.ok(Number.isInteger(b.p2_5) && Number.isInteger(b.p97_5));
});

test("any següent: 19 casos, 72,5→59,0, 59,5→58,8, Girona 81→41 i 11,3 menys", () => {
  const anys = temporades.map((t) => t.t);
  const casos = supera.flatMap((e) => {
    const seg = equip(anys[anys.indexOf(e.t) + 1], e.equip);
    return seg ? [{ ...e, punts_seg: seg.punts, esperats_seg: seg.esperats }] : [];
  });
  assert.strictEqual(casos.length, ref.any_seguent.length);
  assert.ok(casos.every((c) => c.punts_seg < c.punts));
  const despres = equip("2024-25", "Girona FC");
  const m = (camp) => f(mitjana(casos, camp), 1);
  diu(`Tots ${casos.length} baixen.`, `passen de ${m("punts")} punts a ${m("punts_seg")}.`,
    `De ${m("esperats")} a ${m("esperats_seg")} de mitjana.`,
    `El Girona, de ${girona.punts} a ${despres.punts}.`, `en va fer ${f(-despres.dif, 1)} menys dels esperats.`,
    `${NOMBRES[supera.length - casos.length]} equips del 2025-26 encara no tenen any següent.`);
});

test("8 miracles i 1 cas dubtós: el Sevilla 2014-15", () => {
  const miracles = supera.filter((e) => e.rang >= 7);
  const falten = (t) => equips.filter((e) => e.t === t && e.valor == null).length;
  const dubtosos = supera.filter((e) => e.rang < 7 && e.rang + falten(e.t) >= 7);
  assert.strictEqual(miracles.length, ref.miracles);
  assert.strictEqual(dubtosos.length, 1);
  assert.strictEqual(ref.dubtosos, 1);
  diu(`${NOMBRES[miracles.length]} miracles, i un cas dubtós.`,
    `El ${dubtosos[0].equip} ${dubtosos[0].t} hi podria entrar`);
  // La llista de l'HTML: els de les dades, per ordre cronològic
  const llista = [...html.matchAll(/data-t="([^"]+)" data-club="([^"]+)">([^<]+)</g)];
  assert.deepStrictEqual(llista.map((m) => [m[1], m[2]]), miracles.map((e) => [e.t, e.equip]));
  for (const [, t, club, nom] of llista) assert.strictEqual(nom, `${club.replace(" FC", "")} ${t}`);
});

test("menys miracles dels esperats: 8 contra 17 (11-25) i 13 grans contra 7", () => {
  const grans = supera.filter((e) => e.rang != null && e.rang <= 6).length;
  const { miracles: m, grans: g } = ref.banda;
  assert.strictEqual(grans, ref.grans);
  assert.ok(ref.miracles < m.p2_5 && grans > g.p97_5);
  diu("Menys miracles dels que esperaríem.",
    `n'esperaríem uns ${m.p50}, gairebé sempre entre ${m.p2_5} i ${m.p97_5}, i n'hi ha ${ref.miracles}.`,
    `n'esperaríem ${g.p50} i n'hi ha ${grans}.`);
});

test("plantilla: el 2014-15 el rang es calcula amb 18 equips", () => {
  const any = equips.filter((e) => e.t === "2014-15");
  assert.deepStrictEqual(any.filter((e) => e.valor == null).map((e) => e.equip).sort(), ["Atlètic de Madrid", "Vila-real"]);
  diu(`el rang d'aquell any es calcula amb ${any.filter((e) => e.rang != null).length} equips.`);
});

test("explorador: l'Espanyol 2019-20 fa 17,8 punts menys dels esperats", () => {
  const e = equip("2019-20", "RCD Espanyol");
  diu(`Comencem per l'Espanyol ${e.t}, l'altra cara del Girona: ${f(-e.dif, 1)} punts menys dels esperats.`);
});
