// Escenes i panell fix.
//
// Cada escena es registra amb Escenes.registra(id, {dibuixa, actualitza, taula, resum}), on id és el
// data-escena de la seva <section>:
//   dibuixa(ctx)          crea el gràfic dins de ctx.arrel (un div buit d'amplada x alçada píxels)
//   actualitza(ctx, pas)  mostra el pas `pas` (index del .pas dins la secció, començant per 0)
//   taula()               {capcalera: [text], files: [[text]]}, amb les xifres ja formatades
//   resum()               text que descriu el gràfic
//   atura(ctx)            opcional: atura temporitzadors abans de tornar a dibuixar o de treure el panell
//   ctx = {arrel, amplada, alcada, animat, marcador(xifres)}; xifres = 4 x {etiqueta, valor, destacat}
// El mateix ctx es passa a dibuixa i a actualitza: les seleccions s'hi poden guardar. Hi pot haver
// diversos ctx alhora i es tornen a crear en redimensionar: l'estat triat pel lector no hi va; va al
// mòdul de l'escena, i quan canvia es crida Escenes.refresca(id).
const Escenes = (function () {
  const ALCADA_MINIMA = 620;  // per sota, el panell no és fix i cada pas té el seu gràfic
  const FRACCIO_PANELL = .58; // alçada màxima del panell respecte de la finestra
  const GRAFIC_MINIM = 120;
  // Elements que serveixen de referència per no perdre el lloc en redimensionar
  const ANCORES = "header, main h2, .pas, .prediccio, .nota, section > p, #explorador-app > *";

  const escenes = {};
  // Panells dibuixats: {seccio, escena, tram, panell, brut (pas que es llegeix), pas (el que s'ensenya), ctx, fix}
  const vistes = [];
  let dibuixat = null; // {ample, alt} del darrer dibuix
  let ancora = null;

  function registra(id, escena) {
    escenes[id] = escena;
  }

  function format(n, decimals = 0) {
    return n.toLocaleString("ca-ES", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      .replace("-", "\u2212"); // signe menys, no guionet
  }

  function crea(etiqueta, classe, text) {
    const el = document.createElement(etiqueta);
    if (classe) el.className = classe;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function escriuMarcador(llista, xifres) {
    llista.replaceChildren(...xifres.map(({ etiqueta, valor, destacat }) => {
      const casella = crea("div", destacat ? "destacat" : "");
      casella.append(crea("dt", "", etiqueta), crea("dd", String(valor).length > 7 ? "llarg" : "", valor));
      return casella;
    }));
  }

  // Últim pas que es pot ensenyar al gràfic (-1: encara cap). Una predicció sense resposta atura
  // el gràfic fins que el primer pas de després arriba a la línia: passar de llarg és saltar-la
  function limit(seccio, passos) {
    const prediccio = seccio.querySelector(".prediccio:not([data-revelada])");
    const i = prediccio
      ? passos.findIndex((p) => prediccio.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)
      : -1;
    if (i < 0 || passos[i].getBoundingClientRect().top <= Scroll.linia()) return passos.length - 1;
    return i - 1;
  }

  function interromp(arrel) {
    d3.select(arrel).interrupt().selectAll("*").interrupt();
  }

  // Alçada que queda per al gràfic dins del 58 % de la finestra
  function espai(panell) {
    // L'alçada del darrer dibuix: els canvis petits que s'ignoren tampoc no refan cap panell
    return Math.floor(dibuixat.alt * FRACCIO_PANELL) - panell.offsetHeight;
  }

  function creaPanell(seccio, desti, alPrincipi) {
    const panell = crea("div", "panell");
    const llista = crea("dl", "marcador");
    const arrel = crea("div", "grafic");
    arrel.setAttribute("role", "group");
    escriuMarcador(llista, [1, 2, 3, 4].map(() => ({ etiqueta: "—", valor: "—" })));
    // Ocupa el lloc del gràfic mentre el panell és .reservat (vegeu el CSS)
    panell.append(llista, arrel, crea("p", "espera", "Respon o continua baixant per veure el gràfic."));
    const llegenda = seccio.querySelector(".llegenda");
    if (llegenda && alPrincipi) {
      const copia = llegenda.cloneNode(true);
      copia.hidden = false;
      panell.append(copia);
    }
    // Sense panell fix, el gràfic del pas va just abans dels controls que el canvien
    const control = desti.querySelector(":scope > :is(.control, #simulacio)");
    if (alPrincipi) desti.prepend(panell);
    else if (control) control.before(panell);
    else desti.append(panell);
    return panell;
  }

  function dibuixa(vista, alcada) {
    const { panell, escena, fix } = vista;
    const arrel = panell.querySelector(".grafic");
    const llista = panell.querySelector(".marcador");
    if (vista.ctx) escena.atura?.(vista.ctx);
    interromp(arrel);
    arrel.replaceChildren();
    arrel.style.height = alcada + "px";
    arrel.setAttribute("aria-label", escena.resum());
    vista.ctx = {
      arrel,
      amplada: arrel.clientWidth,
      alcada,
      animat: fix && !matchMedia("(prefers-reduced-motion: reduce)").matches,
      marcador: (xifres) => escriuMarcador(llista, xifres),
    };
    escena.dibuixa(vista.ctx);
    escena.actualitza(vista.ctx, vista.pas);
  }

  // Si el marcador ha crescut i el panell passa del màxim, el gràfic es torna a fer més baix
  function ajusta(vista) {
    if (!vista.fix) return;
    const alcada = Math.max(GRAFIC_MINIM, vista.ctx.alcada + espai(vista.panell));
    if (alcada < vista.ctx.alcada) dibuixa(vista, alcada);
  }

  function esborra(seccio) {
    for (let i = vistes.length - 1; i >= 0; i--) {
      const vista = vistes[i];
      if (vista.seccio !== seccio) continue;
      vista.escena.atura?.(vista.ctx);
      interromp(vista.ctx.arrel);
      vista.panell.remove();
      vistes.splice(i, 1);
    }
    seccio.querySelectorAll(".tram").forEach((t) => t.classList.remove("fix"));
  }

  function omple(seccio, escena) {
    const detalls = seccio.querySelector("details.dades");
    if (!detalls?.open) return;
    const { capcalera, files } = escena.taula();
    const taula = crea("table");
    const cap = taula.createTHead().insertRow();
    capcalera.forEach((text) => {
      const th = crea("th", "", text);
      th.scope = "col";
      cap.append(th);
    });
    const cos = taula.createTBody();
    files.forEach((fila) => {
      const tr = cos.insertRow();
      fila.forEach((valor, i) => {
        const cella = crea(i ? "td" : "th", "", valor);
        if (!i) cella.scope = "row";
        tr.append(cella);
      });
    });
    const marc = crea("div", "desplacable");
    marc.tabIndex = 0;
    marc.setAttribute("role", "region");
    marc.setAttribute("aria-label", "Taula de dades: " + seccio.querySelector("h2").textContent);
    marc.append(taula);
    detalls.querySelector("div").replaceChildren(crea("p", "", escena.resum()), marc);
  }

  // Taula desplegable del gràfic, fora del panell; s'omple quan s'obre
  function taulaDades(seccio, escena) {
    let detalls = seccio.querySelector("details.dades");
    if (detalls) return detalls;
    detalls = crea("details", "dades");
    detalls.append(crea("summary", "", "Dades del gràfic"), crea("div"));
    detalls.addEventListener("toggle", () => omple(seccio, escena));
    const trams = seccio.querySelectorAll(".tram");
    trams[trams.length - 1].after(detalls);
    return detalls;
  }

  function munta(seccio) {
    esborra(seccio);
    const llegenda = seccio.querySelector(".llegenda");
    if (llegenda) llegenda.hidden = true; // va dins del panell
    const escena = escenes[seccio.dataset.escena];
    if (!escena) return;

    const passos = [...seccio.querySelectorAll(".pas")];
    const maxim = limit(seccio, passos);
    const inicial = (brut) => Math.max(0, Math.min(brut, maxim));
    taulaDades(seccio, escena);

    const trams = [...seccio.querySelectorAll(".tram")];
    let fix = innerHeight >= ALCADA_MINIMA;
    if (fix) {
      // Amb text molt gran pot no quedar lloc per al gràfic: llavors tampoc no es fixa
      const prova = creaPanell(seccio, trams[0], true);
      fix = espai(prova) >= GRAFIC_MINIM;
      prova.remove();
    }

    if (fix) {
      for (const tram of trams) {
        const brut = Scroll.pasDelTram(tram);
        const panell = creaPanell(seccio, tram, true);
        const vista = { seccio, escena, tram, panell, brut, pas: inicial(brut), fix };
        tram.classList.add("fix");
        vistes.push(vista);
        dibuixa(vista, Math.max(GRAFIC_MINIM, espai(panell)));
        ajusta(vista);
      }
    } else {
      passos.forEach((element, i) => {
        const panell = creaPanell(seccio, element, false);
        const vista = { seccio, escena, panell, brut: i, pas: inicial(i), fix };
        vistes.push(vista);
        const amplada = panell.querySelector(".grafic").clientWidth;
        dibuixa(vista, Math.round(Math.max(180, Math.min(320, amplada * .75, innerHeight * .6))));
      });
      // La llegenda, una sola vegada i abans del primer gràfic
      if (llegenda) llegenda.hidden = false;
    }
    omple(seccio, escena);
    posa(seccio);
  }

  // Posa cada gràfic de la secció al pas que toca. Si encara no se'n pot ensenyar cap, el panell
  // hi és però no es veu: el lloc queda reservat i la pàgina no salta quan apareix
  function posa(seccio) {
    const seves = vistes.filter((v) => v.seccio === seccio);
    if (!seves.length) return;
    const maxim = limit(seccio, [...seccio.querySelectorAll(".pas")]);
    seccio.querySelector("details.dades").classList.toggle("reservat", maxim < 0);
    for (const vista of seves) {
      vista.panell.classList.toggle("reservat", maxim < 0);
      const nou = Math.max(0, Math.min(vista.brut, maxim));
      if (nou === vista.pas) continue;
      vista.pas = nou;
      interromp(vista.ctx.arrel);
      vista.escena.actualitza(vista.ctx, nou);
      ajusta(vista);
    }
  }

  // Crida del scroll: en un tram de l'escena `id` s'està llegint el pas `pas`
  function mostra(id, pas) {
    const seccio = document.querySelector(`section[data-escena="${id}"]`);
    const tram = seccio.querySelectorAll(".pas")[pas].closest(".tram");
    for (const vista of vistes) if (vista.tram === tram) vista.brut = pas;
    posa(seccio);
  }

  // El lector ha canviat una selecció de l'escena: gràfic, resum i taula oberta es tornen a fer
  function refresca(id) {
    const seccio = document.querySelector(`section[data-escena="${id}"]`);
    const seves = vistes.filter((v) => v.seccio === seccio);
    if (!seves.length) return;
    for (const vista of seves) {
      dibuixa(vista, vista.ctx.alcada);
      ajusta(vista);
    }
    omple(seccio, seves[0].escena);
  }

  // Recorda quin element hi ha a la línia de lectura (o el següent, si la línia cau en un buit;
  // al final de la pàgina, el darrer): quina part se n'ha passat i quants píxels falten per arribar-hi
  function apunta() {
    ancora = null;
    if (scrollY === 0) return;
    for (const element of document.querySelectorAll(ANCORES)) {
      const caixa = element.getBoundingClientRect();
      if (!caixa.height) continue;
      const passat = Scroll.linia() - caixa.top;
      ancora = { element, part: Math.max(0, passat) / caixa.height, buit: Math.min(0, passat) };
      if (caixa.bottom > Scroll.linia()) return;
    }
  }

  function torna({ element, part, buit }) {
    const caixa = element.getBoundingClientRect();
    scrollBy({ top: caixa.top + part * caixa.height + buit - Scroll.linia(), behavior: "instant" });
  }

  function redibuixa() {
    const ample = document.querySelector("main").clientWidth;
    const alt = innerHeight;
    if (dibuixat && ample === dibuixat.ample) {
      // La barra del navegador del mòbil canvia una mica l'alçada: no cal refer res
      const mateixMode = (alt >= ALCADA_MINIMA) === (dibuixat.alt >= ALCADA_MINIMA);
      if (mateixMode && Math.abs(alt - dibuixat.alt) < dibuixat.alt * .15) return;
      // Un teclat en pantalla: no s'ha de refer el panell on s'està escrivint (es farà en sortir-ne)
      if (document.activeElement.closest(".panell")) return;
    }
    dibuixat = { ample, alt };
    const abans = ancora;
    document.querySelectorAll("section[data-escena]").forEach(munta);
    if (abans) torna(abans);
    for (const vista of vistes) if (vista.tram) vista.brut = Scroll.pasDelTram(vista.tram);
    document.querySelectorAll("section[data-escena]").forEach(posa);
    apunta();
  }

  // El navegador recol·loca el scroll abans que hi hagi els panells. Ell s'encarrega d'Enrere i
  // Endavant dins la pàgina; només en tornar-la a carregar es corregeix, amb el lloc desat a l'historial
  function recorda() {
    const desat = history.state?.lloc;
    if (desat) {
      // Després de load, perquè el navegador ja hagi fet la seva recol·locació
      addEventListener("load", () => setTimeout(() => {
        torna({ ...desat, element: document.querySelectorAll(ANCORES)[desat.index] });
        apunta();
      }));
    }
    // Es desa quan el scroll s'atura: el que s'escriu en sortir de la pàgina ja no es conserva
    let espera;
    addEventListener("scroll", () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        const lloc = ancora && {
          index: [...document.querySelectorAll(ANCORES)].indexOf(ancora.element),
          part: ancora.part,
          buit: ancora.buit,
        };
        history.replaceState({ ...history.state, lloc }, "");
      }, 200);
    }, { passive: true });
  }

  // El focus no pot quedar mai sota el panell fix
  function destapa(event) {
    const pas = event.target.closest(".pas");
    const panell = pas && pas.parentElement.querySelector(":scope > .panell");
    if (!panell) return;
    // Amb l'alçada del panell, i no on és ara: en pujar la pàgina torna a quedar enganxat a dalt
    const tapat = panell.offsetHeight - event.target.getBoundingClientRect().top;
    if (tapat > 0) scrollBy({ top: -(tapat + 12), behavior: "instant" });
  }

  function inicia() {
    addEventListener("scroll", apunta, { passive: true });
    recorda();
    redibuixa();
    addEventListener("resize", redibuixa);
    new ResizeObserver(redibuixa).observe(document.querySelector("main"));
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => {
      dibuixat = null;
      redibuixa();
    });
    document.addEventListener("focusin", destapa);
    document.addEventListener("focusout", () => setTimeout(redibuixa));
    document.addEventListener("revelada", (event) => {
      const seccio = event.target.closest("section[data-escena]");
      if (seccio) posa(seccio);
    });
  }

  return { registra, format, inicia, mostra, refresca };
})();

if (typeof module !== "undefined") module.exports = Escenes;
