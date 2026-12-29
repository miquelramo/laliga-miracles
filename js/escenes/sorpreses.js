// Escena 4: tots els partits segons la probabilitat que les quotes donaven al resultat.
(function () {
  const GRANS = ["FC Barcelona", "Reial Madrid"];

  // La sorpresa són bits: -log2 de la probabilitat del resultat que es va produir
  const probabilitat = (p) => 2 ** -p.sorpresa;
  const perdGranACasa = (p) => GRANS.includes(p.local) && p.res === "V";

  function topSorpreses(partits, n, club) {
    return partits.filter((p) => !club || p.local === club || p.visitant === club)
      .sort((a, b) => b.sorpresa - a.sorpresa)
      .slice(0, n);
  }

  if (typeof module !== "undefined") module.exports = { probabilitat, perdGranACasa, topSorpreses };
  if (typeof Escenes === "undefined") return;

  const f = Escenes.format;
  const partits = DADES.partits;
  const top = topSorpreses(partits, 10);
  const grans = top.filter(perdGranACasa).length;
  const temps = partits.map((p) => new Date(p.data));
  const clubs = [...new Set(partits.map((p) => p.local))].sort((a, b) => a.localeCompare(b, "ca"));
  // Noms curts per al marcador i les etiquetes
  const CURTS = { "FC Barcelona": "Barça", "Reial Madrid": "Madrid", "Atlètic de Madrid": "Atlètic",
    "Deportivo de la Corunya": "Deportivo", "Sporting de Gijón": "Sporting", "Reial Societat": "R. Societat",
    "Rayo Vallecano": "Rayo", "Athletic Club": "Athletic", "Celta de Vigo": "Celta", "RCD Espanyol": "Espanyol",
    "RCD Mallorca": "Mallorca", "Girona FC": "Girona" };
  const curt = (nom) => CURTS[nom] ?? nom;
  const data = (p) => new Date(p.data).toLocaleDateString("ca-ES");
  const pct = (p) => `${f(probabilitat(p) * 100, 1)} %`;
  const resultat = (p) => `${curt(p.local)} ${p.gl}–${p.gv} ${curt(p.visitant)}`;
  const linia = (p) => `${resultat(p)}, ${data(p)}: les quotes donaven un ${pct(p)} a aquest resultat.`;

  let club = ""; // triat pel lector
  const triades = () => (club ? topSorpreses(partits, 10, club) : top);
  let llista;
  let titol;

  function escriuLlista() {
    titol.textContent = club ? `Les 10 més grans de: ${club}` : "Les 10 sorpreses més grans";
    llista.replaceChildren(...triades().map((p) => Comu.crea("li", {}, `${resultat(p)} · ${data(p)} · ${pct(p)}`)));
  }

  const darrer = document.querySelectorAll('section[data-escena="sorpreses"] .pas')[2];
  {
    const caixa = Comu.crea("div", { class: "control" });
    const select = Comu.crea("select", { id: "sorpreses-club" });
    select.append(Comu.crea("option", { value: "" }, "Tots els clubs"),
      ...clubs.map((c) => Comu.crea("option", { value: c }, c)));
    caixa.append(Comu.crea("label", { for: select.id }, "Busca un club"), select);
    titol = Comu.crea("p", { class: "titol-llista" });
    llista = Comu.crea("ol", { class: "llista-top" });
    darrer.append(caixa, titol, llista);
    club = select.value;
    escriuLlista();
    select.addEventListener("change", () => {
      club = select.value;
      escriuLlista();
      Escenes.refresca("sorpreses");
    });
  }

  function marcador(ctx, p) {
    ctx.marcador([
      { etiqueta: "Partit", valor: `${curt(p.local)} – ${curt(p.visitant)}` },
      { etiqueta: "Resultat", valor: `${p.gl}–${p.gv}` },
      { etiqueta: "Probabilitat", valor: pct(p), destacat: true },
      { etiqueta: "Data", valor: data(p) },
    ]);
  }

  // Què es ressalta a cada pas: partit del marcador, marques sobre el núvol, peu i club
  function estat(pas) {
    if (pas === 0) return { p: top[0], marques: [top[0]], etiqueta: true, peu: linia(top[0]), club: "" };
    if (pas === 1) {
      return { p: top[0], marques: top, club: "",
        peu: `Les 10 més grans. ◆ Barça o Madrid perden a casa (${grans}) · ○ altres (${top.length - grans})` };
    }
    if (!club) {
      return { p: top[0], marques: [], club: "", peu: "Tria un club per ressaltar-ne els partits." };
    }
    const seus = partits.filter((p) => p.local === club || p.visitant === club).length;
    const [primer] = triades();
    return { p: primer, marques: [primer], etiqueta: true, club,
      peu: `◆ ${club}: ${f(seus)} partits. El més inesperat: ${resultat(primer)}, ${pct(primer)}.` };
  }

  // Punts opacs (contrast 3:1) i alineats al píxel. En pantalles estretes el núvol dens va amb punts
  // d'1 px perquè no sigui una taca; els aïllats de dalt són més grans
  function pintaNuvol(ctx, triat) {
    const { pinzell, x, y, ample, alt } = ctx;
    const colors = getComputedStyle(document.documentElement);
    pinzell.clearRect(0, 0, ample, alt);
    pinzell.fillStyle = colors.getPropertyValue(triat ? "--marca-fosca" : "--marca");
    const dens = ample < 500 ? 1 : 2;
    partits.forEach((p, i) => {
      const mida = p.sorpresa > 2.5 ? 3 : dens;
      pinzell.fillRect(Math.round(x(temps[i]) - mida / 2), Math.round(y(p.sorpresa) - mida / 2), mida, mida);
    });
    if (!triat) return;
    pinzell.fillStyle = colors.getPropertyValue("--protagonista");
    partits.forEach((p, i) => {
      if (p.local !== triat && p.visitant !== triat) return;
      const cx = x(temps[i]);
      const cy = y(p.sorpresa);
      pinzell.beginPath();
      pinzell.moveTo(cx, cy - 3.5);
      pinzell.lineTo(cx + 3.5, cy);
      pinzell.lineTo(cx, cy + 3.5);
      pinzell.lineTo(cx - 3.5, cy);
      pinzell.fill();
    });
  }

  // El club triat només canvia la llista i el pas 3: el resum ho diu perquè els passos 1-2 els ensenyen tots
  function resumPrimer() {
    const [p] = triades();
    const qui = club ? `A la llista, el més inesperat (${club})` : "El més inesperat";
    return `${qui}: ${resultat(p)}, ${data(p)}, amb un ${pct(p)} de probabilitat. `;
  }

  Escenes.registra("sorpreses", {
    dibuixa(ctx) {
      const caixa = Comu.llenc(ctx);
      const { ample, alt } = caixa;
      const dpr = window.devicePixelRatio || 1;
      const llenc = caixa.llenc.append("canvas").attr("width", Math.round(ample * dpr))
        .attr("height", Math.round(alt * dpr)).attr("aria-hidden", "true").node();
      const pinzell = llenc.getContext("2d");
      pinzell.scale(dpr, dpr);
      const svg = Comu.svg(caixa);
      const baix = alt - 20;
      const x = d3.scaleTime(d3.extent(temps), [44, ample - 6]);
      const y = d3.scaleLinear([0, 5.3], [baix, 18]);
      for (const v of [.5, .25, .1, .05, .03]) {
        const altura = y(-Math.log2(v));
        svg.append("line").attr("class", "reixa").attr("x1", 40).attr("x2", ample).attr("y1", altura).attr("y2", altura);
        svg.append("text").attr("x", 36).attr("y", altura + 4).attr("text-anchor", "end").text(`${f(v * 100)} %`);
      }
      for (const any of [2014, 2017, 2020, 2023]) {
        svg.append("text").attr("x", x(new Date(any, 0, 1))).attr("y", alt - 4).attr("text-anchor", "middle").text(any);
      }
      svg.append("text").attr("x", 0).attr("y", 10).text("Probabilitat del resultat");

      const marques = svg.append("g");
      const anella = svg.append("circle").attr("class", "anella").attr("r", 7).attr("opacity", 0);

      // El detall amb ratolí o tacte és un afegit, i és l'únic lloc per a la resta de partits:
      // la llista i la taula només porten els 10 més inesperats
      const veins = d3.Delaunay.from(partits, (_, i) => x(temps[i]), (p) => y(p.sorpresa));
      const restaura = () => {
        const e = estat(ctx.pas);
        anella.attr("opacity", 0);
        ctx.peu.text(e.peu);
        marcador(ctx, e.p);
      };
      const mostra = (event) => {
        const [mx, my] = d3.pointer(event, svg.node());
        const i = veins.find(mx, my);
        const p = partits[i];
        if (Math.hypot(x(temps[i]) - mx, y(p.sorpresa) - my) > 20) return restaura();
        anella.attr("opacity", 1).attr("cx", x(temps[i])).attr("cy", y(p.sorpresa));
        ctx.peu.text(linia(p));
        marcador(ctx, p);
      };
      svg.on("pointermove", (event) => { if (event.pointerType === "mouse") mostra(event); })
        .on("pointerleave", (event) => { if (event.pointerType === "mouse") restaura(); })
        .on("click", mostra);

      Object.assign(ctx, { pinzell, x, y, ample, alt, marques, anella, peu: caixa.peu });
    },

    actualitza(ctx, pas) {
      Comu.canvi(ctx, pas);
      const e = estat(pas);
      const { x, y } = ctx;
      pintaNuvol(ctx, e.club);
      ctx.anella.attr("opacity", 0);
      ctx.marques.selectAll("*").remove();
      const g = ctx.marques.append("g").attr("opacity", ctx.anima ? 0 : 1);
      Comu.mou(ctx, g).attr("opacity", 1);
      g.selectAll("path").data(e.marques).join("path")
        .attr("class", (p) => (e.club || perdGranACasa(p) ? "protagonista vora" : "altra"))
        .attr("d", (p) => d3.symbol(e.club || perdGranACasa(p) ? d3.symbolDiamond2 : d3.symbolCircle,
          e.marques.length > 1 ? 80 : 180)())
        .attr("transform", (p) => `translate(${x(new Date(p.data))},${y(p.sorpresa)})`);
      if (e.etiqueta) {
        // L'etiqueta va al costat del punt on hi cap
        const px = x(new Date(e.p.data));
        const text = g.append("text").attr("class", "t-protagonista halo").text(`${resultat(e.p)} · ${pct(e.p)}`);
        const llarg = text.node().getComputedTextLength();
        // Si no cap a cap costat, va a sota del punt, sense tapar les xifres de l'eix
        const dreta = px + 12 + llarg <= ctx.ample;
        const esquerra = !dreta && px - 12 - llarg >= 44;
        const inici = dreta ? px + 12 : esquerra ? px - 12 - llarg
          : Math.max(44, Math.min(ctx.ample - llarg, px - llarg / 2));
        text.attr("x", inici).attr("y", y(e.p.sorpresa) + (dreta || esquerra ? 5 : 24));
      }
      ctx.peu.text(e.peu);
      marcador(ctx, e.p);
    },

    taula: () => ({
      capcalera: ["Partit", "Data", "Probabilitat del resultat"],
      files: triades().map((p) => [resultat(p), data(p), pct(p)]),
    }),

    resum: () => `Núvol dels ${f(partits.length)} partits segons la probabilitat que les quotes donaven al resultat. `
      + resumPrimer()
      + `En ${grans} dels 10 més inesperats de tots, el Barça o el Madrid perden a casa.`,
  });
})();
