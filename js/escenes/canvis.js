// Escena 5: distància de valor i punts a casa i a fora, temporada a temporada.
(function () {
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const temporades = DADES.temporades;
  const noms = temporades.map((t) => t.t);
  const PANDEMIA = temporades.find((t) => t.t === "2020-21");
  const DESTACADES = ["2012-13", "2020-21", "2025-26"]; // les que cita el primer pas
  const darrera = temporades[temporades.length - 1];
  const incompleta = temporades.find((t) => t.incompleta);
  const avantatge = (t) => t.casa - t.fora;
  const aFavor = temporades.filter((t) => t.casa > t.fora).length;
  const curta = (t) => t.slice(2);
  const vegades = (v) => `${f(v, 1)}×`;

  // La dada incompleta és la del valor de plantilla: els punts d'aquell any hi són tots
  const EIX = "Eix de punts de 0,6 a 1,85, no des de 0.";
  const BUIT = `Distància ${incompleta.t} (punt buit): incompleta.`;
  const PEUS = [
    `En ambre, les del text. ${BUIT} ${EIX}`,
    `Punts per partit a casa i a fora. ${EIX} ${BUIT}`,
    `${PANDEMIA.t}: ${f(PANDEMIA.casa, 2)} a casa i ${f(PANDEMIA.fora, 2)} a fora, la diferència més petita. `
      + `${EIX} ${BUIT}`,
  ];

  const casella = (etiqueta, valor, destacat) => ({ etiqueta, valor, destacat });
  const deTemporada = (t, destacat) => [
    casella("Temporada", t.t),
    casella("Distància de valor", vegades(t.bretxa), destacat === 1),
    casella("Punts a casa", f(t.casa, 2), destacat === 2),
    casella("Punts a fora", f(t.fora, 2)),
  ];
  const MARCADORS = [
    deTemporada(darrera, 1),
    [casella("Més punts a casa", `${aFavor}/${temporades.length}`, true),
      casella("A casa, mitjana", f(d3.mean(temporades, (t) => t.casa), 2)),
      casella("A fora, mitjana", f(d3.mean(temporades, (t) => t.fora), 2)),
      casella("Avantatge a casa", f(d3.mean(temporades, avantatge), 2))],
    deTemporada(PANDEMIA, 2),
  ];

  const simbol = (tipus, mida) => d3.symbol(tipus, mida)();

  // Els dos gràfics tenen els mateixos marges: l'eix de temporades és el mateix
  function marc(svg, { x0, y0, w, h }, titol, domini, marques, decimals) {
    const baix = y0 + h - 19;
    const x = d3.scalePoint(noms, [x0 + 24, x0 + w - 12]);
    const y = d3.scaleLinear(domini, [baix, y0 + 30]);
    for (const v of marques) {
      svg.append("line").attr("class", "reixa").attr("x1", x0 + 24).attr("x2", x0 + w).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("x", x0 + 20).attr("y", y(v) + 4).attr("text-anchor", "end").text(f(v, decimals));
    }
    svg.append("text").attr("x", x0).attr("y", y0 + 11).text(titol);
    for (const [t, ancora, px] of [[noms[0], "start", x0 + 22],
      [PANDEMIA.t, "middle", x(PANDEMIA.t) - (w < 170 ? 6 : 0)],
      [darrera.t, "end", x0 + w]]) {
      svg.append("text").attr("x", px).attr("y", baix + 17).attr("text-anchor", ancora).text(curta(t));
    }
    return { x, y, baix, dalt: y0 + 18 };
  }

  // Un tram per cada parell de temporades; discontinu si toca la dada incompleta
  function trams(svg, { x, y }, valor) {
    return svg.append("g").selectAll("path").data(d3.pairs(temporades)).join("path")
      .attr("d", (p) => d3.line().x((t) => x(t.t)).y((t) => y(t[valor]))(p));
  }
  const punts = (svg, { x, y }, valor) => svg.append("g").selectAll("path").data(temporades).join("path")
    .attr("transform", (t) => `translate(${x(t.t)},${y(t[valor])})`);
  const discontinu = (p) => (p[0].incompleta || p[1].incompleta ? " curta" : ""); // només a la distància

  function etiqueta(svg, m, t, valor, text, dy) {
    const ancora = t === temporades[0] ? "start" : t === darrera ? "end" : "middle";
    const dx = { start: -6, end: 6, middle: 0 }[ancora];
    return svg.append("text").attr("class", "halo t-fort").attr("text-anchor", ancora)
      .attr("x", m.x(t.t) + dx).attr("y", m.y(t[valor]) + dy).text(text);
  }

  Escenes.registra("canvis", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const svg = Comu.svg(caixa);
      // Un sobre l'altre només si hi ha prou alçada i no prou amplada
      const costat = ample >= 520 || alt < 230;
      const gap = costat ? 12 : 8;
      const w = costat ? (ample - gap) / 2 : ample;
      const h = costat ? alt : (alt - gap) / 2;
      const dalt = marc(svg, { x0: 0, y0: 0, w, h }, "Distància de valor", [0, 9.5], [0, 4], 0);
      const baix = marc(svg, { x0: costat ? w + gap : 0, y0: costat ? 0 : h + gap, w, h },
        "Punts per partit", [.6, 1.85], [1, 1.5], 1); // no comença a zero: ho diu el peu

      const guies = svg.append("g");
      for (const m of [dalt, baix]) {
        guies.append("line").attr("class", "llindar").attr("x1", m.x(PANDEMIA.t)).attr("x2", m.x(PANDEMIA.t))
          .attr("y1", m.dalt).attr("y2", m.baix);
      }

      const bretxa = trams(svg, dalt, "bretxa");
      const area = svg.append("path").attr("class", "area").attr("d", d3.area().x((t) => baix.x(t.t))
        .y0((t) => baix.y(t.fora)).y1((t) => baix.y(t.casa))(temporades));
      const casa = trams(svg, baix, "casa");
      const fora = trams(svg, baix, "fora");
      const pBretxa = punts(svg, dalt, "bretxa");
      const pCasa = punts(svg, baix, "casa");
      const pFora = punts(svg, baix, "fora");

      const nom = (text, t, valor, dy) => svg.append("text").attr("class", "halo")
        .attr("x", baix.x(t) - 4).attr("y", baix.y(valor) + dy).text(text);
      const etCasa = nom("A casa", noms[1], d3.max(temporades, (t) => t.casa), -5);
      nom("A fora", noms[1], d3.min(temporades, (t) => t.fora), 17).attr("class", "halo t-fort");

      const valors = [svg.append("g"), svg.append("g"), svg.append("g")];
      for (const t of temporades.filter((t) => DESTACADES.includes(t.t))) {
        etiqueta(valors[0], dalt, t, "bretxa", f(t.bretxa, 1), t === PANDEMIA ? 19 : -9);
      }
      etiqueta(valors[2], dalt, PANDEMIA, "bretxa", f(PANDEMIA.bretxa, 1), 19);
      etiqueta(valors[2], baix, PANDEMIA, "casa", f(PANDEMIA.casa, 2), -9);
      etiqueta(valors[2], baix, PANDEMIA, "fora", f(PANDEMIA.fora, 2), 19);

      Object.assign(ctx, { guies, bretxa, area, casa, fora, pBretxa, pCasa, pFora, etCasa, valors, peu: caixa.peu });
    },

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      ctx.bretxa.attr("class", (p) => (pas === 1 ? "atenuat-linia" : "marca-linia") + discontinu(p));
      ctx.casa.attr("class", pas === 1 ? "protagonista-linia" : pas === 0 ? "atenuat-linia" : "marca-linia");
      ctx.fora.attr("class", pas === 1 ? "esperat-linia" : pas === 0 ? "atenuat-linia" : "marca-linia");

      // Rombe ambre a les temporades destacades; buit la incompleta; punt petit la resta
      const marca = (ambre, atenuat, buit) => (seleccio) => seleccio
        .attr("class", (t) => (ambre(t) ? "protagonista" : buit(t) ? "altra" : atenuat ? "atenuat" : "marca"))
        .attr("d", (t) => (ambre(t) ? simbol(d3.symbolDiamond2, 110)
          : simbol(d3.symbolCircle, buit(t) ? 45 : 24)));
      const complet = () => false;
      const pandemia = (t) => pas === 2 && t === PANDEMIA;
      marca((t) => (pas === 0 && DESTACADES.includes(t.t)) || pandemia(t), pas === 1, (t) => t.incompleta)(ctx.pBretxa);
      marca(pandemia, pas === 0, complet)(ctx.pCasa);
      marca(pandemia, pas === 0, complet)(ctx.pFora);

      ctx.etCasa.attr("class", "halo " + (pas === 1 ? "t-protagonista" : "t-fort"));
      Comu.mou(ctx, ctx.area).attr("opacity", pas === 0 ? 0 : .25);
      Comu.mou(ctx, ctx.guies).attr("opacity", pas === 2 ? 1 : 0);
      ctx.valors.forEach((g, i) => Comu.mou(ctx, g).attr("opacity", i === pas ? 1 : 0));
      ctx.peu.text(PEUS[pas]);
      ctx.marcador(MARCADORS[pas]);
    },

    taula: () => ({
      capcalera: ["Temporada", "Distància de valor", "Punts a casa", "Punts a fora", "Avantatge a casa"],
      files: temporades.map((t) => [t.t, vegades(t.bretxa) + (t.incompleta ? " (dada incompleta)" : ""),
        f(t.casa, 2), f(t.fora, 2), f(avantatge(t), 2)]),
    }),

    resum: () => "Dos gràfics per temporada. Distància de valor, les tres plantilles més cares entre la mediana: "
      + `${DESTACADES.map((n) => `${n}, ${vegades(temporades.find((t) => t.t === n).bretxa)}`).join("; ")}. `
      + `La distància de valor de ${incompleta.t} és incompleta. Punts per partit a casa i a fora: els de casa són més `
      + `en ${aFavor} de ${temporades.length} temporades, i la diferència més petita és la de ${PANDEMIA.t}.`,
  });
})();
