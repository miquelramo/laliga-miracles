// Explorador: temporada i club, marcador, dispersió valor-punts, trajectòria i taula dels 38 partits.
(function () {
  const { acumulats } = typeof Comu !== "undefined" ? Comu : require("./escenes/comu.js");

  // Còpia ordenada per "data" o "sorpresa"; sentit com a aria-sort
  function ordena(serie, camp, sentit) {
    const signe = sentit === "ascending" ? 1 : -1;
    return [...serie].sort((a, b) => signe * (camp === "data" ? a.data.localeCompare(b.data) : a.sorpresa - b.sorpresa));
  }

  const ordinal = (n) => n + (["r", "n", "r", "t"][n - 1] ?? "è");

  // Posició i rang per valor. Si aquell any falten valors, el rang només compara els equips que en tenen
  function textContext(e, dades) {
    const inici = `${e.equip} ${e.t}: ${ordinal(e.pos)} a la classificació`;
    if (e.rang == null) return inici + ".";
    if (!dades.temporades.find((d) => d.t === e.t).incompleta) return `${inici} i ${ordinal(e.rang)} per valor de plantilla.`;
    const amb = dades.equips.filter((d) => d.t === e.t && d.valor != null).length;
    return `${inici}. Per valor de plantilla, ${ordinal(e.rang)} entre els ${amb} amb valor.`;
  }

  // Els esperats són els de la taula equip-temporada, com al marcador
  const resumTrajectoria = (e, f) => `${e.equip} ${e.t}, 38 partits: ${e.punts} punts i ${f(e.esperats, 1)} esperats.`;

  // Els que van superar l'expectativa en 10 punts o més, de més a menys; tipus: "miracle", "dubtos" o ""
  function superen(dades) {
    const dubtosos = dades.referencia.any_seguent.filter((d) => d.dubtos);
    return dades.equips.filter((e) => e.dif >= 10).sort((a, b) => b.dif - a.dif).map((e) => ({
      ...e,
      tipus: e.rang >= 7 ? "miracle" : dubtosos.some((d) => d.t === e.t && d.equip === e.equip) ? "dubtos" : "",
    }));
  }

  if (typeof module !== "undefined") module.exports = { acumulats, ordena, textContext, resumTrajectoria, superen };
  if (typeof document === "undefined") return;

  const app = document.getElementById("explorador-app");
  const f = Escenes.format;
  const crea = Comu.crea;
  const signe = (n) => (n > 0 ? "+" : "") + f(n, 1);
  const data = (d) => new Date(d).toLocaleDateString("ca-ES");
  const RESULTATS = { V: "victòria", E: "empat", D: "derrota" };
  const temporades = DADES.temporades.map((t) => t.t);
  const lligaDe = (t) => DADES.equips.filter((e) => e.t === t);
  // Si el que es veu no és el cas inicial
  const triat = () => Estat.escriu(estat) !== Estat.escriu(Estat.llegeix("", DADES.equips));
  const equipTriat = () => lligaDe(estat.t).find((e) => e.equip === estat.equip);
  const avis = (id, noms) => document.getElementById("avis-" + id).content.textContent
    .replace(/\{(club|altre)\}/g, (_, clau) => noms[clau]);

  let estat; // {t, equip}: el que es veu
  let preferit; // últim club triat; el substitut d'una temporada on no jugava no compta

  // Controls
  const controls = crea("div", { class: "explora-controls" });
  const [selTemporada, selClub] = [["explora-temporada", "Temporada"], ["explora-club", "Club"]].map(([id, text]) => {
    const caixa = crea("div", { class: "control" });
    const select = crea("select", { id });
    caixa.append(crea("label", { for: id }, text), select);
    controls.append(caixa);
    return select;
  });
  selTemporada.append(...temporades.map((t) => crea("option", { value: t }, t)));

  const notificacio = crea("p", { class: "explora-avis", role: "status" });
  const marcador = crea("dl", { class: "marcador" });
  const context = crea("p", { id: "explora-context", class: "explora-context" });
  const senseValor = crea("p", { class: "explora-sense-valor" });

  function grafic(titol) {
    const arrel = crea("div", { class: "grafic explora-grafic" });
    const peu = crea("p", { class: "peu" });
    return { titol: crea("h3", {}, titol), arrel, peu };
  }
  const dispersio = grafic("Valor i punts a la temporada");
  const trajectoria = grafic("Punts partit a partit");

  // Taula: la capçalera es crea un sol cop, així l'ordre i el focus es conserven
  let ordre = { camp: "data", sentit: "ascending" };
  const taula = crea("table", { class: "explora-taula" });
  const capcalera = taula.createTHead().insertRow();
  const ordenables = {};
  for (const [text, camp] of [["Data", "data"], ["Rival"], ["Casa o fora"], ["Resultat"], ["Sorpresa", "sorpresa"],
    ["Punts acumulats"]]) {
    const th = crea("th", { scope: "col" }, camp ? undefined : text);
    capcalera.append(th);
    if (!camp) continue;
    ordenables[camp] = th;
    const boto = crea("button", { type: "button" }, text);
    th.append(boto);
    boto.addEventListener("click", () => {
      // La primera vegada: les dates, de la més antiga; la sorpresa, de la més gran
      const sentit = ordre.camp !== camp ? (camp === "data" ? "ascending" : "descending")
        : ordre.sentit === "ascending" ? "descending" : "ascending";
      ordre = { camp, sentit };
      escriuTaula();
    });
  }
  const cos = taula.createTBody();
  const marc = crea("div", { class: "desplacable explora-marc", tabindex: "0", role: "region" });
  marc.append(taula);

  // Enllaç a un cas: l'adreça surt sempre d'Estat
  const enllac = ({ t, equip }, ...contingut) => {
    const a = crea("a", { href: Estat.escriu({ t, equip }) });
    a.append(...contingut);
    return a;
  };
  const TIPUS = { miracle: ["◆", "miracle"], dubtos: ["◇", "cas dubtós"] };
  const llista = crea("details", { class: "explora-llista" });
  {
    const casos = superen(DADES);
    const ol = crea("ol");
    ol.append(...casos.map((e) => {
      const li = crea("li");
      li.append(enllac(e, `${e.equip} ${e.t}`), ` ${signe(e.dif)}`);
      if (e.tipus) {
        const [simbol, text] = TIPUS[e.tipus];
        const marca = crea("span", { class: "tipus" });
        marca.append(crea("span", { "aria-hidden": "true" }, simbol), ` ${text}`);
        li.append(" ", marca);
      }
      return li;
    }));
    llista.append(crea("summary", {}, `Els ${casos.length} que van superar l'expectativa`), ol);
  }
  // Els miracles anomenats al relat
  document.querySelectorAll("[data-t]").forEach((el) => {
    el.replaceWith(enllac({ t: el.dataset.t, equip: el.dataset.club }, el.textContent));
  });

  app.append(controls, llista, notificacio, marcador, context, senseValor,
    dispersio.titol, dispersio.arrel, dispersio.peu,
    trajectoria.titol, trajectoria.arrel, trajectoria.peu,
    crea("h3", {}, "Els 38 partits"),
    crea("p", { class: "secundari" }, "Sorpresa: la probabilitat que les quotes donaven al resultat; com més baixa, "
      + "més sorpresa. Al resultat, el primer equip juga a casa."),
    marc);

  function escriuTaula() {
    for (const [camp, th] of Object.entries(ordenables)) {
      if (camp === ordre.camp) th.setAttribute("aria-sort", ordre.sentit);
      else th.removeAttribute("aria-sort");
    }
    const serie = acumulats(DADES.partits, estat.equip, estat.t);
    cos.replaceChildren(...ordena(serie, ordre.camp, ordre.sentit).map((d) => {
      const tr = crea("tr");
      tr.append(crea("th", { scope: "row" }, data(d.data)),
        ...[d.rival, d.casa ? "Casa" : "Fora", `${d.gl}–${d.gv} (${RESULTATS[d.res]})`,
          `${f(2 ** -d.sorpresa * 100, 1)} %`, d.punts].map((valor) => crea("td", {}, valor)));
      return tr;
    }));
    marc.setAttribute("aria-label", `Taula dels partits: ${estat.equip} ${estat.t}`);
  }

  function escriuMarcador(e) {
    marcador.replaceChildren(...[["Punts", String(e.punts)], ["Esperats", f(e.esperats, 1)],
      ["Diferència", signe(e.dif), true], ["Valor", e.valor == null ? "—" : `${f(e.valor)} M€`]]
      .map(([etiqueta, valor, destacat]) => {
        const casella = crea("div", destacat ? { class: "destacat" } : {});
        casella.append(crea("dt", {}, etiqueta), crea("dd", valor.length > 7 ? { class: "llarg" } : {}, valor));
        return casella;
      }));
    context.textContent = textContext(e, DADES);
    senseValor.textContent = e.valor == null ? avis("sense-valor", {}) : "";
    senseValor.hidden = e.valor != null;
  }

  function llenc({ arrel }) {
    const ample = arrel.clientWidth;
    const alt = Math.round(Math.max(300, Math.min(420, ample * .6)));
    arrel.style.height = alt + "px";
    const svg = d3.select(arrel).html("").append("svg").attr("viewBox", `0 0 ${ample} ${alt}`);
    return { svg, ample, alt };
  }

  function reixaY(svg, y, x0, x1) {
    for (const v of [0, 20, 40, 60, 80, 100].filter((v) => v >= y.domain()[0])) {
      svg.append("line").attr("class", "reixa").attr("x1", x0).attr("x2", x1).attr("y1", y(v)).attr("y2", y(v));
      svg.append("text").attr("x", x0 - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(v);
    }
  }

  function pintaDispersio() {
    const focus = dispersio.arrel.contains(document.activeElement) ? document.activeElement.dataset.club : null;
    const lliga = lligaDe(estat.t);
    const amb = lliga.filter((e) => e.valor != null).sort((a, b) => a.valor - b.valor); // ordre del tabulador
    const sense = lliga.filter((e) => e.valor == null).map((e) => e.equip);
    const { svg, ample, alt } = llenc(dispersio);
    const baix = alt - 40;
    const x = d3.scaleLog([19, 1500], [32, ample - 14]);
    const y = d3.scaleLinear([10, 105], [baix, 20]);
    svg.attr("role", "group").attr("aria-label", `Punts segons el valor de la plantilla, ${estat.t}. `
      + "Tria un punt per veure'n el club.");
    reixaY(svg, y, 32, ample - 14);
    for (const v of [20, 50, 100, 200, 500, 1000]) {
      svg.append("line").attr("class", "reixa").attr("x1", x(v)).attr("x2", x(v)).attr("y1", baix).attr("y2", baix + 4);
      svg.append("text").attr("x", x(v)).attr("y", baix + 17).attr("text-anchor", "middle").text(f(v));
    }
    svg.append("text").attr("x", ample / 2).attr("y", alt - 3).attr("text-anchor", "middle")
      .text("Valor de la plantilla (M€)");
    svg.append("text").attr("x", 0).attr("y", 10).text("Punts");

    const punts = svg.append("g").selectAll("g").data(amb).join("g")
      .attr("class", "explora-punt").attr("tabindex", 0).attr("role", "button")
      .attr("data-club", (e) => e.equip)
      .attr("aria-pressed", (e) => String(e.equip === estat.equip))
      .attr("aria-label", (e) => `${e.equip}: ${f(e.valor)} milions d'euros, ${e.punts} punts`)
      .attr("transform", (e) => `translate(${x(e.valor)},${y(e.punts)})`)
      .on("keydown", (event, e) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        tria(e.equip);
      });
    // Un clic sense coordenades (lector de pantalla) tria el punt; la resta els resol el gràfic
    punts.on("click", (event, e) => {
      if (event.detail !== 0) return;
      event.stopPropagation();
      tria(e.equip);
    });
    punts.append("circle").attr("class", "marca").attr("r", 5.5);
    punts.append("circle").attr("class", "anell").attr("r", 13);

    // El triat es dibuixa al damunt, sense canviar l'ordre dels punts
    const meu = amb.find((e) => e.equip === estat.equip);
    if (meu) {
      const px = x(meu.valor);
      const damunt = svg.append("g").attr("pointer-events", "none");
      damunt.append("circle").attr("class", "protagonista vora").attr("r", 9).attr("cx", px).attr("cy", y(meu.punts));
      const nom = damunt.append("text").attr("class", "t-protagonista halo")
        .attr("y", y(meu.punts) - 15).text(meu.equip);
      // L'etiqueta va al primer lloc on no tapa cap punt: a sobre, a sota, als costats i cada cop més lluny
      const py = y(meu.punts);
      const caixa = nom.node().getBBox(); // amb y = py - 15
      const dalt = caixa.y - (py - 15);
      const llarg = caixa.width;
      const xs = [Math.max(36, Math.min(px - llarg / 2, ample - llarg)), px + 14, px - 14 - llarg];
      const llocs = [[xs[0], py - 15], [xs[0], py + 25], [xs[1], py + 5], [xs[2], py + 5]];
      for (let salt = 24; salt <= 160; salt += 8) {
        for (const tx of xs) llocs.push([tx, py - salt], [tx, py + salt]);
      }
      const tapats = ([tx, ty]) => amb.filter((e) => {
        const r = e === meu ? 9 : 6;
        return x(e.valor) + r > tx && x(e.valor) - r < tx + llarg
          && y(e.punts) + r > ty + dalt && y(e.punts) - r < ty + dalt + caixa.height;
      }).length;
      const dins = llocs.filter(([tx, ty]) => tx >= 36 && tx + llarg <= ample && ty + dalt >= 0 && ty <= baix - 6);
      const [tx, ty] = d3.least(dins, tapats);
      nom.attr("x", tx).attr("y", ty);
      // Si queda lluny del punt, una línia els uneix
      if (Math.abs(ty - py) > 30) {
        damunt.insert("line", "text").attr("class", "guia").attr("x1", px).attr("y1", py + (ty < py ? -9 : 9))
          .attr("x2", Math.max(tx, Math.min(px, tx + llarg))).attr("y2", ty < py ? ty + 5 : ty + dalt);
      }
    }

    // Zona de toc ampliada: el punt més proper dins de 22 px, sense que les zones es tapin entre elles
    svg.on("click", (event) => {
      const [px, py] = d3.pointer(event);
      const distancia = (e) => Math.hypot(x(e.valor) - px, y(e.punts) - py);
      const proper = d3.least(amb, distancia);
      if (distancia(proper) <= 22) tria(proper.equip);
    });

    dispersio.peu.textContent = `Cada punt és un equip de la ${estat.t}; en ambre, el triat. Eix horitzontal: `
      + "cada salt multiplica el valor." + (sense.length ? ` Sense valor, no dibuixats: ${sense.join(", ")}.` : "");
    if (focus) [...punts.nodes()].find((n) => n.dataset.club === focus)?.focus({ preventScroll: true });
  }

  function pintaTrajectoria() {
    const serie = acumulats(DADES.partits, estat.equip, estat.t);
    const fi = serie[serie.length - 1];
    const { svg, ample, alt } = llenc(trajectoria);
    const baix = alt - 22;
    const x = d3.scaleLinear([1, serie.length], [32, ample - 68]);
    const y = d3.scaleLinear([0, 105], [baix, 20]);
    const resum = resumTrajectoria(equipTriat(), f);
    svg.attr("role", "img").attr("aria-label", "Punts acumulats, reals i esperats. " + resum);
    reixaY(svg, y, 32, ample - 68);
    for (const n of [1, 10, 19, 29, 38]) {
      svg.append("text").attr("x", x(n)).attr("y", alt - 4).attr("text-anchor", "middle").text(n);
    }
    svg.append("text").attr("x", ample).attr("y", alt - 4).attr("text-anchor", "end").text("Partit");
    svg.append("text").attr("x", 0).attr("y", 10).text("Punts acumulats");
    svg.append("path").attr("class", "area")
      .attr("d", d3.area().x((d) => x(d.n)).y0((d) => y(d.esperats)).y1((d) => y(d.punts))(serie));
    svg.append("path").attr("class", "esperat-linia discontinua")
      .attr("d", d3.line().x((d) => x(d.n)).y((d) => y(d.esperats))(serie));
    svg.append("path").attr("class", "protagonista-linia")
      .attr("d", d3.line().x((d) => x(d.n)).y((d) => y(d.punts))(serie));
    svg.append("circle").attr("class", "protagonista").attr("r", 6).attr("cx", x(fi.n)).attr("cy", y(fi.punts));
    svg.append("circle").attr("class", "esperat-punt").attr("r", 4).attr("cx", x(fi.n)).attr("cy", y(fi.esperats));
    // Cada etiqueta va del costat del seu punt, i no es trepitgen
    const amunt = fi.punts >= fi.esperats;
    const mig = (y(fi.punts) + y(fi.esperats)) / 2;
    const lloc = (valor, dalt) => dalt ? Math.min(y(valor), mig - 9) + 4 : Math.max(y(valor), mig + 9) + 4;
    svg.append("text").attr("class", "t-protagonista halo").attr("x", x(fi.n) + 9)
      .attr("y", lloc(fi.punts, amunt)).text("Punts");
    svg.append("text").attr("class", "t-fort halo").attr("x", x(fi.n) + 9)
      .attr("y", lloc(fi.esperats, !amunt)).text("Esperats");
    trajectoria.peu.textContent = `${resum} Línia contínua: punts; discontínua: esperats.`;
  }

  function pinta() {
    selTemporada.value = estat.t;
    selClub.replaceChildren(...lligaDe(estat.t).map((e) => e.equip).sort((a, b) => a.localeCompare(b, "ca"))
      .map((c) => crea("option", { value: c }, c)));
    selClub.value = estat.equip;
    escriuMarcador(equipTriat());
    pintaDispersio();
    pintaTrajectoria();
    escriuTaula();
  }

  function aplica({ t, equip, avis: motiu }) {
    estat = { t, equip };
    notificacio.textContent = motiu ? avis(motiu.tipus, motiu) : "";
    pinta();
  }

  // Tria del lector als controls: escriu l'adreça. history.state guarda el lloc de lectura
  function desa(nou) {
    aplica(nou);
    history.replaceState(history.state, "", Estat.escriu(estat));
  }
  function tria(equip) {
    preferit = equip;
    desa({ t: estat.t, equip });
  }

  selClub.addEventListener("change", () => tria(selClub.value));
  selTemporada.addEventListener("change", () => {
    desa(Estat.canviaTemporada(selTemporada.value, preferit, DADES.equips));
  });

  const porta = () => document.getElementById("explorador").scrollIntoView({ behavior: "instant" });

  // Un enllaç amb estat porta a l'explorador; si ja hi ha un lloc de lectura desat, mana aquest
  function situa() {
    if (!history.state?.lloc) porta();
  }

  function mostraAdreca() {
    const nou = Estat.llegeix(location.hash, DADES.equips);
    preferit = nou.equip;
    aplica(nou);
  }

  // Enllaços de la pàgina a un cas: també si ja és el de l'adreça (llavors no hi ha hashchange).
  // El focus va al títol, que es llegeix amb la descripció del cas obert
  const titol = document.getElementById("h-explorador");
  titol.tabIndex = -1;
  titol.setAttribute("aria-describedby", context.id);
  document.addEventListener("click", (event) => {
    const a = event.target.closest("a");
    if (!a || !Estat.esEstat(a.hash) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (a.hash !== location.hash) history.pushState(null, "", a.hash);
    mostraAdreca();
    llista.open = false; // si no, el cas quedaria sota la llista
    porta();
    titol.focus({ preventScroll: true });
  });

  // L'avís inicial s'escriu quan la regió role="status" ja és a la pàgina, perquè s'anunciï
  const { avis: motiuInicial, ...inicial } = Estat.llegeix(location.hash, DADES.equips);
  preferit = inicial.equip;
  aplica(inicial);
  if (motiuInicial) setTimeout(() => { notificacio.textContent = avis(motiuInicial.tipus, motiuInicial); });
  if (Estat.esEstat(location.hash)) addEventListener("load", () => setTimeout(situa));
  addEventListener("hashchange", () => {
    if (Estat.esEstat(location.hash)) {
      mostraAdreca();
      situa();
    } else if (location.hash === "" || (location.hash === "#explorador" && history.state)) {
      mostraAdreca(); // Enrere o Endavant fins a una entrada d'abans de cap tria
    } else if (location.hash === "#explorador" && triat()) {
      history.replaceState(history.state, "", Estat.escriu(estat));
    }
  });

  let ample = app.clientWidth;
  function repinta() {
    if (app.clientWidth === ample) return;
    ample = app.clientWidth;
    pintaDispersio();
    pintaTrajectoria();
  }
  // En redimensionar s'ha de fer abans que escenari.js torni al lloc de lectura (s'ha registrat després);
  // l'observador cobreix els canvis d'amplada sense resize (la barra de desplaçament)
  addEventListener("resize", repinta);
  new ResizeObserver(repinta).observe(app);
})();
