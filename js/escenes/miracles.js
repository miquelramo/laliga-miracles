// Escena 6: diferència entre punts i esperats dels 280 equips, i una mostra sortejada de nou.
(function () {
  const REGLE = [10, 40]; // límits del regle del nombre d'equips amb +10 o més

  // Text que assenyala una mostra que no cap al regle ("" si hi cap)
  const foraDeRegle = (n) => (n < REGLE[0] ? `< ${REGLE[0]}` : n > REGLE[1] ? `> ${REGLE[1]}` : "");

  if (typeof module !== "undefined") module.exports = { foraDeRegle };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const ref = DADES.referencia;
  const LLINDAR = 10;
  const DE = -30; // límits de l'eix; els intervals són d'1 punt
  const A = 32;
  const LLAVOR = 41; // primera llavor amb tants equips amb +10 com la mediana (25)
  const girona = DADES.equips.find((e) => e.equip === "Girona FC" && e.t === "2023-24");
  const signe = (v, decimals = 1) => (v > 0 ? "+" : "") + f(v, decimals);
  const interval = (dif) => Math.max(0, Math.min(A - DE - 1, Math.floor(dif) - DE));
  const recompte = (equips) => {
    const n = Array(A - DE).fill(0);
    for (const e of equips) n[interval(e.dif)]++;
    return n;
  };
  const reals = recompte(DADES.equips);
  // Posició de cada equip dins la pila del seu interval; el Girona, a baix del seu
  const piles = Array(A - DE).fill(0);
  const punts = [...DADES.equips].sort((a, b) => (b === girona) - (a === girona))
    .map((e) => ({ e, i: interval(e.dif), k: piles[interval(e.dif)]++ }));

  // La primera mostra és sempre la mateixa; les següents, les que demana el lector
  let mostra;
  let simulats;
  let superen;
  let maxim;
  let primera = true; // la que s'ha triat per típica, fins al primer clic
  function nova(aleatori) {
    mostra = Simulacio.temporades(DADES.partits, aleatori);
    simulats = recompte(mostra);
    superen = mostra.filter((e) => e.dif >= LLINDAR).length;
    maxim = Math.max(...mostra.map((e) => e.dif));
  }
  nova(Simulacio.llavor(LLAVOR));

  // Intervals de 5 punts, amb els dos extrems oberts
  function intervalsTaula() {
    const talls = d3.range(-20, 25, 5);
    const nom = (a, b) => `Diferència de ${signe(a, 0)} a menys de ${signe(b, 0)}`;
    return [
      [`Diferència de menys de ${signe(talls[0], 0)}`, (e) => e.dif < talls[0]],
      ...d3.pairs(talls).map(([a, b]) => [nom(a, b), (e) => e.dif >= a && e.dif < b]),
      [`Diferència de ${signe(talls[talls.length - 1], 0)} o més`, (e) => e.dif >= talls[talls.length - 1]],
    ];
  }

  const casella = (etiqueta, valor, destacat) => ({ etiqueta, valor: String(valor), destacat });
  function marcador(pas) {
    if (pas === 0) {
      // La simulació encara no s'ha explicat: les seves xifres surten al pas següent
      return [casella("Diferència", signe(girona.dif), true), casella("Equips amb +10 o més", ref.superen),
        casella("A la simulació", "—"), casella("Màxim", "—")];
    }
    if (pas === 1) {
      return [casella("Reals amb +10 o més", ref.superen), casella("A la simulació", superen, true),
        casella("Màxim real", signe(girona.dif)), casella("Màxim simulat", signe(maxim))];
    }
    return [casella("A la realitat", ref.superen, true), casella("Simulació típica", f(ref.banda.superen.p50)),
      casella("A la simulació", superen), casella("Màxim", signe(maxim))];
  }

  const { p2_5: BAIX, p50: MITJA, p97_5: ALT } = ref.banda.superen;
  const peu = (pas) => [
    "Cercles: els 280 equips reals. En ambre, el Girona.",
    "Cercles: equips reals. Línia: una mostra simulada"
      + (primera ? `, triada per típica (${superen} amb +10, com la mediana).` : " de 14 temporades."),
    `Equips amb +10: franja habitual ${BAIX}–${ALT}. ◆ real ${ref.superen} · ○ aquesta mostra ${superen}.`,
  ][pas];

  // Escales del pas: al darrer, el regle ocupa la part de sota
  function escales(ctx, pas) {
    const regle = pas === 2 ? (ctx.alt < 200 ? 46 : 64) : 0;
    const base = ctx.alt - 16 - regle;
    const unitat = (base - 16) / Math.max(24, ...reals, ...simulats);
    const radi = Math.max(1.4, Math.min(ctx.x(1) - ctx.x(0), unitat) * .48);
    return { base, unitat, radi, regle };
  }

  function pinta(ctx) {
    const pas = ctx.pas;
    const { x } = ctx;
    const { base, unitat, radi, regle } = escales(ctx, pas);
    const cy = (d) => base - unitat * (d.k + .5);
    const estret = ctx.ample < 500;
    Comu.mou(ctx, ctx.punts).attr("cx", (d) => x(DE + d.i + .5)).attr("cy", cy).attr("r", radi);
    const vores = [...simulats, simulats[simulats.length - 1]];
    Comu.mou(ctx, ctx.contorn).attr("opacity", pas ? 1 : 0).attr("d", d3.line().curve(d3.curveStepAfter)
      .x((_, i) => x(DE + i)).y((n) => base - unitat * n)(vores));
    Comu.mou(ctx, ctx.llegendaSim).attr("opacity", pas ? 1 : 0);
    Comu.mou(ctx, ctx.llindar).attr("y2", base);
    Comu.mou(ctx, ctx.eix).attr("transform", `translate(0,${base + 13})`);

    const g = punts[0];
    const gx = x(DE + g.i + .5);
    const gy = cy(g);
    const ety = Math.max(30, base * .45);
    Comu.mou(ctx, ctx.puntGirona).attr("transform", `translate(${gx},${gy})`)
      .attr("d", d3.symbol(d3.symbolDiamond2, estret ? 70 : 150)());
    Comu.mou(ctx, ctx.guia).attr("x1", gx).attr("x2", gx).attr("y1", ety + 4).attr("y2", gy - 8);
    Comu.mou(ctx, ctx.etGirona).attr("x", Math.min(gx, ctx.ample - 46)).attr("y", ety);

    Comu.mou(ctx, ctx.regle).attr("opacity", regle ? 1 : 0);
    ctx.regle.attr("transform", `translate(0,${ctx.alt - (regle || 46)})`);
    // Fora del regle no hi ha cercle: es diu a l'extrem, per no posar-lo on no toca
    const fora = foraDeRegle(superen);
    ctx.puntMostra.attr("opacity", fora ? 0 : 1).attr("cx", fora ? 0 : ctx.xr(superen));
    ctx.foraMostra.text(fora && `○ ${fora}`).attr("x", superen < REGLE[0] ? 0 : ctx.ample)
      .attr("text-anchor", superen < REGLE[0] ? "start" : "end");
    ctx.peu.text(peu(pas));
    ctx.marcador(marcador(pas));
  }

  const ctxs = new Set(); // panells dibuixats, per repintar-los en clicar
  const estat = Comu.crea("p", { role: "status", class: "nota" });
  const caixaSimula = document.querySelector("#simulacio");
  const boto = document.querySelector("#simula");
  boto.after(estat); // entre el botó i la nota, amb l'alçada reservada al CSS
  caixaSimula.removeAttribute("hidden");
  boto.addEventListener("click", () => {
    nova(Math.random);
    primera = false;
    // Amb la taula oberta cal tornar-la a omplir, i això ho fa el controlador redibuixant
    if (document.querySelector('section[data-escena="miracles"] details.dades')?.open) Escenes.refresca("miracles");
    else {
      ctxs.forEach((ctx) => {
        ctx.anima = ctx.animat;
        pinta(ctx);
      });
    }
    estat.textContent = `Mostra nova: ${superen} equips amb +10 o més i una diferència màxima de ${signe(maxim)}.`;
  });

  Escenes.registra("miracles", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const svg = Comu.svg(caixa);
      const x = d3.scaleLinear([DE, A], [4, ample - 4]);

      svg.append("circle").attr("class", "marca").attr("cx", 5).attr("cy", 7).attr("r", 4);
      svg.append("text").attr("x", 13).attr("y", 11).text("Real");
      const llegendaSim = svg.append("g");
      llegendaSim.append("line").attr("class", "sim-linia").attr("x1", 52).attr("x2", 68).attr("y1", 7).attr("y2", 7);
      llegendaSim.append("text").attr("x", 72).attr("y", 11).text("Simulada");
      const llindar = svg.append("line").attr("class", "llindar").attr("x1", x(LLINDAR)).attr("x2", x(LLINDAR))
        .attr("y1", 4);
      svg.append("text").attr("x", x(LLINDAR) + 4).attr("y", 11).attr("class", "t-fort").text("+10");

      const eix = svg.append("g");
      for (const v of [-20, -10, 0, 10, 20]) {
        eix.append("text").attr("x", x(v)).attr("text-anchor", "middle").text(signe(v, 0));
      }
      eix.append("text").attr("x", ample).attr("text-anchor", "end").text("punts");

      const dots = svg.append("g").selectAll("circle").data(punts.slice(1)).join("circle").attr("class", "marca");
      const contorn = svg.append("path").attr("class", "sim-linia");
      const guia = svg.append("line").attr("class", "guia");
      const puntGirona = svg.append("path").attr("class", "protagonista");
      const etGirona = svg.append("text").attr("class", "t-protagonista halo").attr("text-anchor", "middle")
        .text(`Girona ${signe(girona.dif)}`);

      // Regle del nombre d'equips amb +10 o més: franja habitual, mediana, real i aquesta mostra
      const xr = d3.scaleLinear(REGLE, [8, ample - 8]);
      const regle = svg.append("g").attr("opacity", 0);
      const text = (px, py, ancora, valor, classe = "") => regle.append("text").attr("class", classe)
        .attr("x", px).attr("y", py).attr("text-anchor", ancora).text(valor);
      regle.append("line").attr("class", "eix").attr("x1", xr(REGLE[0])).attr("x2", xr(REGLE[1])).attr("y1", 24).attr("y2", 24);
      regle.append("rect").attr("class", "banda").attr("x", xr(BAIX)).attr("width", xr(ALT) - xr(BAIX))
        .attr("y", 17).attr("height", 14);
      regle.append("line").attr("class", "eix").attr("x1", xr(MITJA)).attr("x2", xr(MITJA)).attr("y1", 15).attr("y2", 33);
      regle.append("path").attr("class", "campio").attr("d", d3.symbol(d3.symbolDiamond2, 110)())
        .attr("transform", `translate(${xr(ref.superen)},24)`);
      const puntMostra = regle.append("circle").attr("class", "mostra-punt").attr("cy", 24).attr("r", 8);
      text(xr(ref.superen) + 10, 12, "end", `Real ${ref.superen}`, "t-fort");
      text(xr(MITJA) - 8, 12, "start", `Mediana ${MITJA}`);
      text(xr(BAIX), 44, "middle", BAIX);
      text(xr(ALT), 44, "middle", ALT);
      text(0, 44, "start", "Equips");
      const foraMostra = text(0, 12, "start", "", "t-fort");

      Object.assign(ctx, { x, xr, ample, alt, punts: dots, contorn, llegendaSim, llindar, eix, guia, puntGirona,
        etGirona, regle, puntMostra, foraMostra,
        peu: caixa.peu });
      ctxs.add(ctx);
    },

    atura: (ctx) => ctxs.delete(ctx),

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      pinta(ctx);
    },

    // Primer el recompte per intervals de la realitat i la mostra (l'equivalent en text del gràfic),
    // i després els equips
    taula: () => ({
      capcalera: ["Interval o equip", "Equips reals", "Equips a la mostra", "Punts", "Punts esperats", "Diferència"],
      files: [
        ...intervalsTaula().map(([nom, dins]) =>
          [nom, DADES.equips.filter(dins).length, mostra.filter(dins).length, "—", "—", "—"]),
        ...[...DADES.equips].sort((a, b) => b.dif - a.dif)
          .map((e) => [`${e.t} · ${e.equip}`, "—", "—", e.punts, f(e.esperats, 1), signe(e.dif)]),
      ],
    }),

    resum: () => `Distribució de la diferència entre punts i punts esperats dels ${DADES.equips.length} equips. `
      + `La més gran és la del Girona 2023-24, ${signe(girona.dif)}; ${ref.superen} equips fan +10 o més. `
      + "Als passos següents es compara amb una mostra de 14 temporades sortejades. "
      + "Primer, 10 intervals (reals i mostra); després, els 280 equips.",
  });
})();
