// Escena 7: els que van superar l'expectativa en 10 punts o més, aquell any i el següent.
(function () {
  const LLINDAR = 10;
  const clau = (d) => `${d.t} · ${d.equip}`;

  // Casos amb any següent i casos del darrer any, que encara no en tenen
  function casos(dades) {
    const darrera = dades.temporades[dades.temporades.length - 1].t;
    return {
      seguits: dades.referencia.any_seguent,
      pendents: dades.equips.filter((e) => e.t === darrera && e.dif >= LLINDAR),
    };
  }

  // Separa les etiquetes d'un mateix costat sense sortir de [min, max]
  function separa(etiquetes, espai, min, max) {
    const ordre = [...etiquetes].sort((a, b) => a.y - b.y);
    let terra = min;
    for (const e of ordre) {
      e.y = Math.max(e.y, terra);
      terra = e.y + espai;
    }
    let sostre = max;
    for (let i = ordre.length - 1; i >= 0; i--) {
      ordre[i].y = Math.min(ordre[i].y, sostre);
      sostre = ordre[i].y - espai;
    }
    return ordre;
  }

  // `protagonista`: el Girona quan es destaca; `marcat`: el cas triat pel lector
  function classeLinia(pas, { protagonista, marcat }) {
    if (protagonista) return "protagonista-linia";
    // Als passos 0 i 1 hi ha la mitjana, blanca i contínua: la marcada és discontínua
    if (marcat) return pas < 2 ? "triat-linia discontinua" : "triat-linia";
    return pas < 2 ? "cas-linia" : "atenuat-linia";
  }

  function classeMarca(d, pas, { protagonista, marcat }) {
    if (protagonista) return "protagonista";
    if (pas === 3 && d.dubtos) return "campio buit"; // també marcat: blanc ple vol dir miracle
    if (marcat) return "campio";
    if (pas < 2) return "marca";
    return pas === 3 && d.miracle ? "campio" : "atenuat";
  }

  if (typeof module !== "undefined") module.exports = { casos, separa, classeLinia, classeMarca };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const { seguits, pendents } = casos(DADES);
  const temporades = DADES.temporades.map((t) => t.t);
  const seguent = (t) => temporades[temporades.indexOf(t) + 1];
  const mitjana = (camp) => d3.mean(seguits, (d) => d[camp]);
  const girona = seguits.find((d) => d.equip === "Girona FC" && d.t === "2023-24");
  const miracles = seguits.filter((d) => d.miracle);
  const dubtosos = seguits.filter((d) => d.dubtos);
  const altres = seguits.length - miracles.length - dubtosos.length;
  const senseSeguent = DADES.referencia.miracles - miracles.length;
  const ref = DADES.referencia;
  // Últim pas: casos reals i simulats, segons si el club era entre els sis més valuosos
  const GRUPS = [
    { nom: "Modestos", taula: "Modestos (del 7è valor en avall)", reals: ref.miracles, banda: ref.banda.miracles, protagonista: true },
    { nom: "Grans", taula: "Grans (els sis més valuosos)", reals: ref.grans, banda: ref.banda.grans },
  ];
  const [modestos, grans] = GRUPS;
  let triat = ""; // cas ressaltat pel lector
  const elTriat = () => seguits.find((d) => clau(d) === triat);

  const PEUS = [
    `${seguits.length} casos; ${pendents.length} del ${temporades[temporades.length - 1]}, sense any següent. `
      + "Gruixuda: la mitjana.",
    `Punts esperats. Gruixuda: la mitjana, de ${f(mitjana("esperats"), 1)} a ${f(mitjana("esperats_seg"), 1)}.`,
    "Ambre: punts del Girona. Blanca discontínua: els esperats.",
    `◆ miracle (${miracles.length}) · ◇ amb dubte: ${dubtosos.map((d) => `${d.equip} ${d.t}`).join(", ")} `
      + `· ● la resta (${altres}).` + (senseSeguent ? ` ${senseSeguent} miracles sense any següent.` : ""),
    "Casos amb +10 o més. ◆ reals; barra: franja habitual de la simulació; ratlla: la mediana. "
      + "Grans: els sis més valuosos.",
  ];
  // La llegenda del pas es conserva; el cas marcat s'hi afegeix
  const peu = (pas) => {
    const d = elTriat();
    if (!d || pas === 4) return PEUS[pas];
    const [a, b] = pas === 1 ? [f(d.esperats, 1), f(d.esperats_seg, 1)] : [d.punts, d.punts_seg];
    return `${PEUS[pas]} Marcat${pas < 2 ? " (discontínua)" : ""}: ${d.equip} ${d.t}, ${a} → ${b}.`;
  };

  const casella = (etiqueta, valor, destacat) => ({ etiqueta, valor: String(valor), destacat });
  const mitjanes = (destacat) => [
    casella("Punts, any de la gesta", f(mitjana("punts"), 1)),
    casella("Punts, any següent", f(mitjana("punts_seg"), 1), destacat === 1),
    casella("Esperats, any de la gesta", f(mitjana("esperats"), 1)),
    casella("Esperats, any següent", f(mitjana("esperats_seg"), 1), destacat === 3),
  ];
  const MARCADORS = [
    mitjanes(1),
    mitjanes(3),
    [casella(`Punts, ${girona.t}`, girona.punts), casella(`Punts, ${seguent(girona.t)}`, girona.punts_seg, true),
      casella(`Esperats, ${girona.t}`, f(girona.esperats, 1)),
      casella(`Esperats, ${seguent(girona.t)}`, f(girona.esperats_seg, 1))],
    [casella("Casos amb any següent", seguits.length), casella("Miracles", miracles.length, true),
      casella("Amb dubte", dubtosos.length), casella("Sense any següent", pendents.length)],
    [casella("Miracles reals", modestos.reals, true), casella("A la simulació", modestos.banda.p50),
      casella("Grans, reals", grans.reals), casella("Grans, a la simulació", grans.banda.p50)],
  ];

  // Selector al pas dels miracles, fora del gràfic: val per a tots els passos menys el de la comparació
  const passos = document.querySelectorAll('section[data-escena="seguent"] .pas');
  const caixa = Comu.crea("div", { class: "control" });
  const select = Comu.crea("select", { id: "seguent-cas" });
  select.append(Comu.crea("option", { value: "" }, "Cap"),
    ...seguits.map((d) => Comu.crea("option", { value: clau(d) }, clau(d))));
  caixa.append(Comu.crea("label", { for: "seguent-cas" }, "Marca un equip i una temporada"), select);
  passos[3].append(caixa);
  select.addEventListener("change", () => {
    triat = select.value;
    Escenes.refresca("seguent");
  });

  // Aspecte de cada cas a cada pas
  const protagonista = (d, pas) => d === girona && pas >= 2;
  const estat = (d, pas) => ({ protagonista: protagonista(d, pas), marcat: clau(d) === triat });
  const forma = (d, pas) => {
    const rombe = d.miracle || (pas === 3 && d.dubtos);
    const gran = protagonista(d, pas) || clau(d) === triat || (pas === 3 && rombe);
    return d3.symbol(rombe ? d3.symbolDiamond2 : d3.symbolCircle, (rombe ? 55 : 30) * (gran ? 2 : 1))();
  };

  function pinta(ctx) {
    const { xa, xb, y } = ctx;
    const compara = ctx.pas === 4;
    Comu.mou(ctx, ctx.casos).attr("opacity", compara ? 0 : 1);
    Comu.mou(ctx, ctx.comparacio).attr("opacity", compara ? 1 : 0);
    ctx.peu.text(peu(ctx.pas));
    ctx.marcador(MARCADORS[ctx.pas]);
    // Amagats, els casos queden com al pas anterior: en tornar enrere ja són al seu lloc
    const pas = compara ? 3 : ctx.pas;
    const camps = pas === 1 ? ["esperats", "esperats_seg"] : ["punts", "punts_seg"];
    ctx.linies.attr("class", (d) => classeLinia(pas, estat(d, pas)));
    Comu.mou(ctx, ctx.linies).attr("x1", xa).attr("x2", xb)
      .attr("y1", (d) => y(d[camps[0]])).attr("y2", (d) => y(d[camps[1]]));
    ctx.marques.forEach((marques, i) => {
      marques.attr("class", (d) => classeMarca(d, pas, estat(d, pas))).attr("d", (d) => forma(d, pas));
      Comu.mou(ctx, marques).attr("transform", (d) => `translate(${i ? xb : xa},${y(d[camps[i]])})`);
    });
    Comu.mou(ctx, ctx.mitjana).attr("opacity", pas < 2 ? 1 : 0)
      .attr("y1", y(mitjana(camps[0]))).attr("y2", y(mitjana(camps[1])));
    Comu.mou(ctx, ctx.esperatGirona).attr("opacity", pas === 2 ? 1 : 0);
    ctx.titol.text(pas === 1 ? "Esperats" : "Punts");

    [0, 1].forEach((costat) => {
      const etiqueta = (d, camp, classe) => {
        const valor = d[camp + (costat ? "_seg" : "")];
        return { y: y(valor) + 4, text: camp === "esperats" ? f(valor, 1) : valor, classe };
      };
      const llista = [];
      const camp = camps[0];
      if (pas < 2) {
        const valor = mitjana(camps[costat]);
        llista.push({ y: y(valor) + 4, text: f(valor, 1), classe: "t-fort" });
      } else {
        llista.push(etiqueta(girona, "punts", "t-protagonista"));
        if (pas === 2) llista.push(etiqueta(girona, "esperats", "t-fort"));
      }
      const d = elTriat();
      if (d && !protagonista(d, pas)) llista.push(etiqueta(d, camp, "t-fort"));
      ctx.etiquetes[costat].selectAll("text").data(separa(llista, 16, 30, ctx.baix + 4)).join("text")
        .attr("class", (e) => e.classe + " halo").attr("text-anchor", costat ? "start" : "end")
        .attr("x", costat ? xb + 10 : xa - 10).attr("y", (e) => e.y).text((e) => e.text);
    });
  }

  // Dues files sobre el mateix regle: franja i mediana de la simulació, i un rombe per als casos reals
  function dibuixaComparacio(svg, ample, alt) {
    const g = svg.append("g").attr("opacity", 0);
    const marge = Math.max(8, ample / 2 - 340);
    const x = d3.scaleLinear([0, 26], [marge, ample - marge]);
    const text = (px, py, ancora, valor, classe = "") => g.append("text").attr("class", classe)
      .attr("x", px).attr("y", py).attr("text-anchor", ancora).text(valor);
    const base = alt - 16;
    for (const v of [0, 5, 10, 15, 20, 25]) {
      g.append("line").attr("class", "reixa").attr("x1", x(v)).attr("x2", x(v)).attr("y1", 0).attr("y2", base);
      text(x(v), alt - 3, "middle", v);
    }
    const pas = base / 2;
    GRUPS.forEach(({ nom, reals, banda, protagonista }, i) => {
      const y = pas * i + pas / 2 + 8; // centre de la franja; les etiquetes, a sobre
      const alcada = Math.min(24, pas - 28);
      const dalt = y - alcada / 2 - 7;
      g.append("rect").attr("class", "banda").attr("x", x(banda.p2_5)).attr("width", x(banda.p97_5) - x(banda.p2_5))
        .attr("y", y - alcada / 2).attr("height", alcada);
      g.append("line").attr("class", "mediana").attr("x1", x(banda.p50)).attr("x2", x(banda.p50))
        .attr("y1", y - alcada / 2 - 3).attr("y2", y + alcada / 2 + 3);
      g.append("path").attr("class", protagonista ? "protagonista vora" : "campio vora")
        .attr("d", d3.symbol(d3.symbolDiamond2, 150)()).attr("transform", `translate(${x(reals)},${y})`);
      text(marge - 8, dalt, "start", nom, "t-fort halo");
      text(x(banda.p50), dalt, "middle", `Mediana ${banda.p50}`, "halo");
      text(x(reals), dalt, "middle", `Reals ${reals}`, protagonista ? "t-protagonista halo" : "t-fort halo");
    });
    return g;
  }

  Escenes.registra("seguent", {
    dibuixa(ctx) {
      const llenc = Comu.llenc(ctx);
      const { ample, alt } = llenc;
      const arrel = Comu.svg(llenc);
      const svg = arrel.append("g"); // els casos; la comparació de l'últim pas va a part
      const baix = alt - 6;
      const marge = Math.max(62, ample / 2 - 340);
      const [xa, xb] = [marge, ample - marge + 8];
      const y = d3.scaleLinear([30, 100], [baix, 24]);
      for (const v of [40, 60, 80, 100]) {
        svg.append("line").attr("class", "reixa").attr("x1", xa).attr("x2", xb).attr("y1", y(v)).attr("y2", y(v));
        svg.append("text").attr("x", 0).attr("y", y(v) + 4).text(v);
      }
      const titolet = (px, text) => svg.append("text").attr("x", px).attr("y", 11).attr("text-anchor", "middle")
        .text(text);
      titolet(Math.max(xa, 50), "Any de la gesta");
      titolet(Math.min(xb, ample - 40), "Any següent");
      const titol = titolet(ample / 2, "Punts").attr("class", "t-fort");

      // El Girona es dibuixa l'últim perquè no quedi tapat
      const ordre = [...seguits].sort((a, b) => (a === girona) - (b === girona) || (clau(a) === triat) - (clau(b) === triat));
      const linies = svg.append("g").selectAll("line").data(ordre).join("line");
      const esperatGirona = svg.append("line").attr("class", "esperat-linia discontinua").attr("x1", xa).attr("x2", xb)
        .attr("y1", y(girona.esperats)).attr("y2", y(girona.esperats_seg));
      const mitjanaLinia = svg.append("line").attr("class", "mitjana-linia").attr("x1", xa).attr("x2", xb);
      const marques = [0, 1].map(() => svg.append("g").selectAll("path").data(ordre).join("path"));
      const etiquetes = [svg.append("g"), svg.append("g")];

      Object.assign(ctx, { casos: svg, comparacio: dibuixaComparacio(arrel, ample, alt), xa, xb, y, baix, titol, linies, esperatGirona, mitjana: mitjanaLinia, marques, etiquetes,
        peu: llenc.peu });
    },

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      pinta(ctx);
    },

    taula: () => ({
      capcalera: ["Temporada i equip", "Cas", "Punts", "Punts l'any següent", "Esperats", "Esperats l'any següent",
        "Casos reals", "Casos a la simulació"],
      files: [
        ...GRUPS.map(({ taula, reals, banda }) => [taula, "Tots els casos", "—", "—", "—", "—", reals,
          `${banda.p50} (entre ${banda.p2_5} i ${banda.p97_5})`]),
        ...seguits.map((d) => [clau(d), d.miracle ? "Miracle" : d.dubtos ? "Amb dubte" : "Altre",
          d.punts, d.punts_seg, f(d.esperats, 1), f(d.esperats_seg, 1), "—", "—"]),
        ...pendents.map((e) => [clau(e), "Sense any següent", e.punts, "—", f(e.esperats, 1), "—", "—", "—"]),
      ],
    }),

    resum: () => `${seguits.length} equips que van superar l'expectativa en 10 punts o més, aquell any i el següent. `
      + `De mitjana, els punts passen de ${f(mitjana("punts"), 1)} a ${f(mitjana("punts_seg"), 1)} i els esperats, `
      + `de ${f(mitjana("esperats"), 1)} a ${f(mitjana("esperats_seg"), 1)}. El Girona passa de ${girona.punts} a `
      + `${girona.punts_seg} punts. ${miracles.length} són miracles. `
      + `Al darrer pas, casos reals i mediana de la simulació: modestos, ${modestos.reals} i ${modestos.banda.p50}; `
      + `els sis clubs més valuosos, ${grans.reals} i ${grans.banda.p50}.`,
  });
})();
