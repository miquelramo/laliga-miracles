// Escena 3: quantes vegades guanya el favorit, per trams de probabilitat i per temporada.
(function () {
  const MARGE = .05; // sense aquesta diferència entre els dos equips no hi ha favorit

  // Probabilitats que es van donar de debò als favorits de cada tram (la més baixa i la més alta)
  function intervals(partits, trams) {
    const probs = partits.filter((p) => Math.abs(p.pl - p.pv) >= MARGE).map((p) => Math.max(p.pl, p.pv));
    const minim = Math.min(...probs);
    const maxim = Math.max(...probs);
    return trams.map((t) => ({ de: Math.max(t.min, minim), a: Math.min(t.max, maxim) }));
  }

  if (typeof module !== "undefined") module.exports = { intervals };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const pct = (v) => `${f(v * 100)} %`;
  const ref = DADES.referencia;
  const trams = ref.trams_favorit;
  const banda = intervals(DADES.partits, trams);
  const temporades = DADES.temporades;
  const total = d3.sum(trams, (t) => t.partits);
  const CURTS = ["<40", "40-50", "50-60", "60-70", "70-80", ">80"];
  const LLARGS = ["< 40 %", "40-50 %", "50-60 %", "60-70 %", "70-80 %", "> 80 %"];
  const DESTACAT = [2, 5]; // tram que destaquen els dos primers passos
  const pitjor = temporades.reduce((a, b) => (b.favorit < a.favorit ? b : a));
  const millor = temporades.reduce((a, b) => (b.favorit > a.favorit ? b : a));

  const PEUS = [
    `Favorit amb 50-60 %: va guanyar ${f(trams[2].guanyats)} de ${f(trams[2].partits)} partits. `
      + "La marca blanca és la probabilitat que li donaven.",
    `Favorit amb més del 80 %: va guanyar ${trams[5].guanyats} de ${trams[5].partits}. `
      + "La marca blanca és la probabilitat que li donaven.",
    "Percentatge de partits que va guanyar el favorit, per temporada. L'eix va de 0 a 100 %.",
  ];

  function xifres(pas) {
    const tram = pas < 2 ? trams[DESTACAT[pas]] : null;
    const guanya = tram ? tram.pct : ref.favorit_global;
    return [
      { etiqueta: "Partits", valor: f(tram ? tram.partits : total) },
      { etiqueta: "Guanya el favorit", valor: pct(guanya), destacat: pas !== 1 },
      { etiqueta: "No guanya", valor: pct(1 - guanya), destacat: pas === 1 },
      { etiqueta: "Tram", valor: tram ? LLARGS[DESTACAT[pas]] : "Tots" },
    ];
  }

  Escenes.registra("favorit", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const svg = Comu.svg(caixa);
      const baix = alt - 34;
      const y = d3.scaleLinear([0, 1], [baix, 24]);
      const gran = matchMedia("(min-width: 900px)").matches; // lletra de 14 px (vegeu el CSS)
      for (const v of [0, .25, .5, .75, 1]) {
        svg.append("line").attr("class", "reixa").attr("x1", 42).attr("x2", ample).attr("y1", y(v)).attr("y2", y(v));
        svg.append("text").attr("x", 38).attr("y", y(v) + 4).attr("text-anchor", "end").text(pct(v));
      }

      const barres = svg.append("g");
      const x = d3.scaleBand(d3.range(trams.length), [46, ample - 2]).padding(.16);
      const tram = barres.selectAll("g").data(trams).join("g").attr("transform", (_, i) => `translate(${x(i)},0)`);
      ctx.rect = tram.append("rect").attr("width", x.bandwidth())
        .attr("y", (t) => y(t.pct)).attr("height", (t) => baix - y(t.pct));
      tram.append("rect").attr("class", "interval").attr("x", -2).attr("width", x.bandwidth() + 4)
        .attr("y", (_, i) => y(banda[i].a)).attr("height", (_, i) => y(banda[i].de) - y(banda[i].a));
      const dins = (dy, text) => tram.append("text").attr("class", "t-fosc").attr("text-anchor", "middle")
        .attr("x", x.bandwidth() / 2).attr("y", baix - dy).text(text);
      dins(gran ? 21 : 19, (t) => pct(t.pct));
      dins(5, (t) => f(t.partits));
      tram.append("text").attr("x", x.bandwidth() / 2).attr("y", baix + 16).attr("text-anchor", "middle")
        .text((_, i) => CURTS[i]);
      barres.append("text").attr("x", ample / 2).attr("y", alt - 3).attr("text-anchor", "middle")
        .text("Probabilitat del favorit (%)");
      barres.append("text").attr("x", 0).attr("y", 10).text("Va guanyar · partits");

      const linia = svg.append("g");
      const xt = d3.scalePoint(temporades.map((t) => t.t), [50, ample - 12]);
      linia.append("path").attr("class", "marca-linia")
        .attr("d", d3.line().x((t) => xt(t.t)).y((t) => y(t.favorit))(temporades));
      const extrem = (t) => t === pitjor || t === millor;
      linia.selectAll("path.temporada").data(temporades).join("path")
        .attr("class", (t) => "temporada " + (extrem(t) ? "protagonista" : "marca"))
        .attr("d", (t) => d3.symbol(extrem(t) ? d3.symbolDiamond2 : d3.symbolCircle, extrem(t) ? 130 : 40)())
        .attr("transform", (t) => `translate(${xt(t.t)},${y(t.favorit)})`);
      // Les etiquetes dels extrems porten la temporada i no surten del gràfic
      const centre = (t) => Math.max(92, Math.min(ample - 54, xt(t.t)));
      for (const [t, dy] of [[millor, -13], [pitjor, 24]]) {
        linia.append("text").attr("class", "t-protagonista halo").attr("text-anchor", "middle")
          .attr("x", centre(t)).attr("y", y(t.favorit) + dy).text(`${pct(t.favorit)} (${t.t})`);
      }
      linia.append("text").attr("x", 44).attr("y", baix + 16).text(temporades[0].t);
      linia.append("text").attr("x", ample).attr("y", baix + 16).attr("text-anchor", "end")
        .text(temporades[temporades.length - 1].t);
      linia.append("text").attr("x", 0).attr("y", 10).text("Guanya el favorit");

      Object.assign(ctx, { barres, linia, peu: caixa.peu });
    },

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      ctx.rect.attr("class", (_, i) => (i === DESTACAT[pas] ? "barra destacada" : "barra"));
      Comu.mou(ctx, ctx.barres).attr("opacity", pas < 2 ? 1 : 0);
      Comu.mou(ctx, ctx.linia).attr("opacity", pas < 2 ? 0 : 1);
      ctx.peu.text(PEUS[pas]);
      ctx.marcador(xifres(pas));
    },

    taula: () => ({
      capcalera: ["Tram o temporada", "Guanya el favorit", "Partits"],
      files: [
        ...trams.map((t, i) => [`Favorit amb ${LLARGS[i]}`, pct(t.pct), f(t.partits)]),
        ["Tots els partits amb favorit", pct(ref.favorit_global), f(total)],
        ...temporades.map((t) => [`Temporada ${t.t}`, pct(t.favorit), "—"]),
      ],
    }),

    resum: () => `El favorit va guanyar el ${pct(ref.favorit_global)} dels ${f(total)} partits amb favorit. `
      + `Per probabilitat que li donaven: ${trams.map((t, i) => `${LLARGS[i]}, ${pct(t.pct)}`).join("; ")}. `
      + `Per temporada, entre el ${pct(pitjor.favorit)} (${pitjor.t}) i el ${pct(millor.favorit)} (${millor.t}).`,
  });
})();
