// Escena 2: valor de mercat de la plantilla (escala logarítmica) i punts.
(function () {
  const CLUB = "Girona FC";
  const TEMPORADA = "2023-24";

  // Lloc que ocuparia l'equip si la Lliga s'ordenés pels punts esperats
  function rangEsperat(equips, club, temporada) {
    const lliga = equips.filter((e) => e.t === temporada);
    const meu = lliga.find((e) => e.equip === club).esperats;
    return 1 + lliga.filter((e) => e.esperats > meu).length;
  }

  function campions(equips) {
    return equips.filter((e) => e.pos === 1);
  }

  if (typeof module !== "undefined") module.exports = { rangEsperat, campions };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const ordinal = (n) => n + (["r", "n", "r", "t"][n - 1] ?? "è");
  const amb = DADES.equips.filter((e) => e.valor != null);
  const lliga = amb.filter((e) => e.t === TEMPORADA);
  const girona = lliga.find((e) => e.equip === CLUB);
  const esperatGirona = rangEsperat(DADES.equips, CLUB, TEMPORADA);
  const esCampio = (e) => e.pos === 1;
  const esGirona = (e) => e === girona;
  const millors = campions(amb).filter((e) => e.rang === 1).length;
  const altres = campions(amb).length - millors;
  const foraTop3 = campions(amb).filter((e) => e.rang > 3).length;
  const temporades = new Set(amb.map((e) => e.t)).size;

  const PEUS = [
    `La Lliga ${TEMPORADA}: cada punt és un dels ${lliga.length} equips.`,
    `Girona ${TEMPORADA}: ${ordinal(girona.rang)} per valor · ${ordinal(esperatGirona)} per punts esperats · `
      + `${ordinal(girona.pos)} a la classificació.`,
    `${amb.length} equips-temporada amb valor de plantilla. En ambre, el Girona ${TEMPORADA}.`,
    `◆ campió amb la plantilla més valuosa (${millors}) · ◇ campió sense (${altres}) · En ambre, el Girona.`,
  ];
  const ETIQUETES = [
    { equip: CLUB, text: "Girona", classe: "t-protagonista", ancora: "middle", dy: -13, passos: [0, 1, 2, 3] },
    { equip: "Reial Madrid", text: "Reial Madrid", classe: "t-fort", ancora: "end", dy: -9, passos: [0, 1] },
    { equip: "FC Barcelona", text: "Barça", classe: "t-fort", ancora: "middle", dy: 19, passos: [0, 1] },
  ];

  // El marcador acompanya el text del pas. El pas 3, amb la resposta de la predicció, ve després
  const casella = (etiqueta, valor, destacat) => ({ etiqueta, valor: String(valor), destacat });
  const MARCADORS = [
    [casella("Valor", `${f(girona.valor)} M€`), casella("Rang per valor", ordinal(girona.rang), true),
      casella("Punts", girona.punts), casella("Posició", ordinal(girona.pos))],
    [casella("Per valor", ordinal(girona.rang)), casella("Per punts esperats", ordinal(esperatGirona)),
      casella("Classificació", ordinal(girona.pos), true), casella("Punts", girona.punts)],
    [casella("Equips-temporada", f(amb.length)), casella("Temporades", temporades),
      casella("Correlació", f(DADES.referencia.correlacio, 2), true), casella("Punts del Girona", girona.punts)],
    [casella("Campions", millors + altres), casella("Els més valuosos", millors, true),
      casella("Altres", altres), casella("Fora del top 3 per valor", foraTop3)],
  ];

  const cercle = d3.symbol(d3.symbolCircle);
  const rombe = d3.symbol(d3.symbolDiamond2);
  const area = (r) => Math.PI * r * r;

  // Aspecte de cada equip a cada pas
  function forma(e, pas, estret) {
    if (esGirona(e)) return cercle.size(area(8))();
    if (pas === 3 && esCampio(e)) return rombe.size(area((e.rang === 1 ? 5.5 : 8) * (estret ? .75 : 1)))();
    if (pas < 2) return cercle.size(area(5))();
    return cercle.size(area((pas === 2 ? 2.5 : 2) - (estret ? .5 : 0)))();
  }
  const classe = (e, pas) => esGirona(e) ? "protagonista"
    : pas < 3 ? "marca" : !esCampio(e) ? "atenuat" : e.rang === 1 ? "campio" : "campio buit";
  // Els que es veuen són opacs, per no perdre contrast
  const opacitat = (e, pas) => (pas >= 2 || e.t === TEMPORADA ? 1 : 0);

  Escenes.registra("plantilla", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const svg = Comu.svg(caixa);
      const baix = alt - 34;
      const x = d3.scaleLog([19, 1500], [32, ample - 12]);
      const y = d3.scaleLinear([10, 105], [baix, 16]);
      for (const v of [20, 40, 60, 80, 100]) {
        svg.append("line").attr("class", "reixa").attr("x1", 32).attr("x2", ample - 12).attr("y1", y(v)).attr("y2", y(v));
        svg.append("text").attr("x", 26).attr("y", y(v) + 4).attr("text-anchor", "end").text(v);
      }
      for (const v of [20, 50, 100, 200, 500, 1000]) {
        svg.append("line").attr("class", "reixa").attr("x1", x(v)).attr("x2", x(v)).attr("y1", baix).attr("y2", baix + 4);
        svg.append("text").attr("x", x(v)).attr("y", baix + 17).attr("text-anchor", "middle").text(f(v));
      }
      svg.append("text").attr("x", ample / 2).attr("y", alt - 3).attr("text-anchor", "middle")
        .text("Valor de la plantilla (M€)");
      svg.append("text").attr("x", 0).attr("y", 10).text("Punts");

      // El Girona es dibuixa l'últim perquè no quedi tapat
      const ordre = [...amb].sort((a, b) => esGirona(a) - esGirona(b) || esCampio(a) - esCampio(b) || b.rang - a.rang);
      ctx.punts = svg.append("g").selectAll("path").data(ordre, (e) => e.t + e.equip).join("path")
        .attr("transform", (e) => `translate(${x(e.valor)},${y(e.punts)})`);
      ctx.etiquetes = svg.append("g").selectAll("text").data(ETIQUETES).join("text")
        .attr("class", (d) => d.classe + " halo").attr("text-anchor", (d) => d.ancora)
        .attr("x", (d) => x(lliga.find((e) => e.equip === d.equip).valor))
        .attr("y", (d) => y(lliga.find((e) => e.equip === d.equip).punts) + d.dy)
        .text((d) => d.text);
      ctx.peu = caixa.peu;
      ctx.estret = ample < 500;
    },

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      ctx.punts.attr("d", (e) => forma(e, pas, ctx.estret)).attr("class", (e) => classe(e, pas));
      Comu.mou(ctx, ctx.punts).attr("opacity", (e) => opacitat(e, pas));
      Comu.mou(ctx, ctx.etiquetes).attr("opacity", (d) => d.passos.includes(pas) ? 1 : 0);
      ctx.peu.text(PEUS[pas]);
      ctx.marcador(MARCADORS[pas]);
    },

    taula: () => ({
      capcalera: ["Temporada i equip", "Valor (M€)", "Rang per valor", "Punts", "Punts esperats", "Posició"],
      files: DADES.equips.map((e) => [`${e.t} · ${e.equip}`, e.valor == null ? "Sense dada" : f(e.valor, 1),
        e.rang == null ? "Sense dada" : ordinal(e.rang), e.punts, f(e.esperats, 1), ordinal(e.pos)]),
    }),

    resum: () => `Gràfic de punts segons el valor de mercat de la plantilla, en escala logarítmica. `
      + `Girona ${TEMPORADA}: ${f(girona.valor)} milions d'euros, ${ordinal(girona.rang)} per valor, `
      + `${ordinal(esperatGirona)} per punts esperats i ${ordinal(girona.pos)} amb ${girona.punts} punts. `
      // Sense el recompte dels campions: es llegeix abans de la predicció
      + `${amb.length} equips-temporada, correlació ${f(DADES.referencia.correlacio, 2)}. `
      + "Al darrer pas es marquen els campions.",
  });
})();
