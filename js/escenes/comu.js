// Peces que comparteixen les escenes: llenç i peu de text dins del gràfic, transicions i elements.
const Comu = {
  // El gràfic es reparteix entre el llenç (SVG o canvas) i un peu de text d'alçada fixa (al CSS)
  llenc(ctx) {
    const arrel = d3.select(ctx.arrel).classed("amb-peu", true);
    const llenc = arrel.append("div").attr("class", "llenc");
    const peu = arrel.append("p").attr("class", "peu");
    const { clientWidth: ample, clientHeight: alt } = llenc.node();
    return { llenc, peu, ample, alt };
  },

  svg({ llenc, ample, alt }) {
    return llenc.append("svg").attr("viewBox", `0 0 ${ample} ${alt}`).attr("aria-hidden", "true");
  },

  // Només s'anima quan un gràfic ja dibuixat canvia de pas
  canvi(ctx, pas) {
    ctx.anima = ctx.animat && ctx.pas !== undefined && ctx.pas !== pas;
    ctx.pas = pas;
  },

  // Sense transició, s'atura la que encara hi hagi: si no, sobreescriuria el que s'hi posa ara
  mou(ctx, seleccio) {
    return ctx.anima ? seleccio.transition().duration(600) : seleccio.interrupt();
  },

  // Acumulats del club, per ordre de data. El resultat es dona des del seu punt de vista
  acumulats(partits, club, temporada) {
    let punts = 0;
    let esperats = 0;
    return partits
      .filter((p) => p.t === temporada && (p.local === club || p.visitant === club))
      .sort((a, b) => a.data.localeCompare(b.data))
      .map((p, i) => {
        const casa = p.local === club;
        const res = p.res === "E" ? "E" : (p.res === "L") === casa ? "V" : "D";
        punts += { V: 3, E: 1, D: 0 }[res];
        esperats += 3 * (casa ? p.pl : p.pv) + p.pe;
        return { n: i + 1, data: p.data, rival: casa ? p.visitant : p.local, casa,
          local: p.local, visitant: p.visitant, gl: p.gl, gv: p.gv, res, punts, esperats, sorpresa: p.sorpresa };
      });
  },

  crea(etiqueta, atributs, text) {
    const el = document.createElement(etiqueta);
    for (const [nom, valor] of Object.entries(atributs || {})) el.setAttribute(nom, valor);
    if (text !== undefined) el.textContent = text;
    return el;
  },
};

if (typeof module !== "undefined") module.exports = Comu;
