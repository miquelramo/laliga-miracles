// Escena 1: el Girona 2023-24, punts reals i esperats acumulats partit a partit.
(function () {
  const CLUB = "Girona FC";
  const TEMPORADA = "2023-24";
  const PASSOS = [7, 19, 24, 38]; // partit fins on es dibuixa a cada pas

  const { acumulats } = typeof Comu !== "undefined" ? Comu : require("./comu.js");

  if (typeof module !== "undefined") module.exports = { acumulats };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const serie = acumulats(DADES.partits, CLUB, TEMPORADA);
  const RESULTATS = { V: "victòria", E: "empat", D: "derrota" };
  const tria = {};    // partit triat pel lector a cada pas
  const controls = []; // el control lliscant de cada pas

  const diferencia = (d) => {
    const dif = d.punts - Number(d.esperats.toFixed(1));
    return (dif > 0 ? "+" : "") + f(dif, 1);
  };
  const marcadorText = (d) => `${d.local} ${d.gl}–${d.gv} ${d.visitant}`;
  const linia = (d) => `Partit ${d.n}, ${d.casa ? "a casa" : "a fora"}: ${marcadorText(d)} (${RESULTATS[d.res]}). `
    + `Acumulat: ${d.punts} punts, ${f(d.esperats, 1)} esperats.`;

  function posaControl(pas, partit) {
    const control = controls[pas];
    control.value = partit;
    control.setAttribute("aria-valuetext", linia(serie[partit - 1]));
  }

  document.querySelectorAll('section[data-escena="girona"] .pas').forEach((element, i) => {
    const id = "girona-partit-" + i;
    const caixa = Comu.crea("div", { class: "control" });
    const control = Comu.crea("input", { id, type: "range", min: 1, max: serie.length, step: 1 });
    caixa.append(Comu.crea("label", { for: id }, "Tria un partit"), control);
    element.append(caixa);
    controls[i] = control;
    posaControl(i, PASSOS[i]);
    control.addEventListener("input", () => {
      tria[i] = Number(control.value);
      posaControl(i, tria[i]);
      Escenes.refresca("girona");
    });
  });

  let retalls = 0;

  function pinta(ctx) {
    const d = serie[(tria[ctx.pas] ?? PASSOS[ctx.pas]) - 1];
    const { x, y, baix } = ctx;
    ctx.marcador([
      { etiqueta: "Partit", valor: String(d.n) },
      { etiqueta: "Punts", valor: String(d.punts), destacat: true },
      { etiqueta: "Esperats", valor: f(d.esperats, 1) },
      { etiqueta: "Diferència", valor: diferencia(d) },
    ]);
    ctx.peu.text(linia(d));
    Comu.mou(ctx, ctx.retall).attr("width", x(d.n) + 3);
    Comu.mou(ctx, ctx.puntReal).attr("cx", x(d.n)).attr("cy", y(d.punts));
    Comu.mou(ctx, ctx.puntEsperat).attr("cx", x(d.n)).attr("cy", y(d.esperats));
    // Les etiquetes no baixen de l'eix ni es trepitgen entre elles
    const yEsperat = Math.min(y(d.esperats) + 18, baix - 3);
    Comu.mou(ctx, ctx.etEsperat).attr("x", x(d.n) + 8).attr("y", yEsperat);
    Comu.mou(ctx, ctx.etReal).attr("x", x(d.n) + 8).attr("y", Math.min(y(d.punts) - 7, yEsperat - 17));
  }

  Escenes.registra("girona", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const svg = Comu.svg(caixa);
      const baix = alt - 20;
      const x = d3.scaleLinear([1, serie.length], [30, ample - 68]);
      const y = d3.scaleLinear([0, 85], [baix, 16]);
      for (const v of [0, 20, 40, 60, 80]) {
        svg.append("line").attr("class", "reixa").attr("x1", 30).attr("x2", ample - 68).attr("y1", y(v)).attr("y2", y(v));
        svg.append("text").attr("x", 24).attr("y", y(v) + 4).attr("text-anchor", "end").text(v);
      }
      for (const n of [1, ...PASSOS]) {
        svg.append("text").attr("x", x(n)).attr("y", alt - 4).attr("text-anchor", "middle").text(n);
      }
      svg.append("text").attr("x", ample).attr("y", alt - 4).attr("text-anchor", "end").text("Partit");
      svg.append("text").attr("x", 0).attr("y", 10).text("Punts acumulats");

      const id = "retall-girona-" + (++retalls);
      ctx.retall = svg.append("clipPath").attr("id", id).append("rect").attr("y", 0).attr("height", alt);
      const traces = svg.append("g").attr("clip-path", `url(#${id})`);
      traces.append("path").attr("class", "area")
        .attr("d", d3.area().x((d) => x(d.n)).y0((d) => y(d.esperats)).y1((d) => y(d.punts))(serie));
      traces.append("path").attr("class", "esperat-linia discontinua")
        .attr("d", d3.line().x((d) => x(d.n)).y((d) => y(d.esperats))(serie));
      traces.append("path").attr("class", "protagonista-linia")
        .attr("d", d3.line().x((d) => x(d.n)).y((d) => y(d.punts))(serie));

      ctx.puntReal = svg.append("circle").attr("class", "protagonista").attr("r", 6);
      ctx.puntEsperat = svg.append("circle").attr("class", "esperat-punt").attr("r", 4);
      ctx.etReal = svg.append("text").attr("class", "t-protagonista halo").text("Punts");
      ctx.etEsperat = svg.append("text").attr("class", "t-fort halo").text("Esperats");

      // Ratolí en passar-hi i tacte en tocar; amb teclat hi ha el control de cada pas
      const escull = (event) => {
        const n = Math.round(x.invert(d3.pointer(event, svg.node())[0]));
        tria[ctx.pas] = Math.max(1, Math.min(serie.length, n));
        posaControl(ctx.pas, tria[ctx.pas]);
        ctx.anima = false;
        pinta(ctx);
      };
      svg.on("pointermove", (event) => { if (event.pointerType === "mouse") escull(event); }).on("click", escull);

      Object.assign(ctx, { x, y, baix, peu: caixa.peu });
    },

    actualitza(ctx, pas) {
      // En canviar de pas es torna al partit del pas
      if (ctx.pas !== undefined && ctx.pas !== pas && tria[ctx.pas]) {
        delete tria[ctx.pas];
        posaControl(ctx.pas, PASSOS[ctx.pas]);
      }
      Comu.canvi(ctx, pas);
      pinta(ctx);
    },

    taula: () => ({
      capcalera: ["Partit", "Data", "Rival", "Lloc", "Resultat", "Punts", "Esperats"],
      files: serie.map((d) => [d.n, new Date(d.data).toLocaleDateString("ca-ES"), d.rival, d.casa ? "Casa" : "Fora",
        `${d.gl}–${d.gv} (${RESULTATS[d.res]})`, d.punts, f(d.esperats, 1)]),
    }),

    resum() {
      const fi = serie[serie.length - 1];
      const fites = PASSOS.map((n) => `partit ${n}, ${serie[n - 1].punts} punts i ${f(serie[n - 1].esperats, 1)} esperats`);
      return `Punts acumulats del Girona 2023-24, reals i esperats: ${fites.join("; ")}. `
        + `Diferència final: ${diferencia(fi)}. Al resultat, el primer equip juga a casa.`;
    },
  });
})();
