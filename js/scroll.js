// Quin pas es llegeix a cada tram: l'últim que ha passat la línia de lectura, al 75 % de l'alçada
// (per sota del panell fix). Surt de la geometria, així que val també després d'un salt o d'una recàrrega.
const Scroll = (function () {
  const linia = () => innerHeight * .75;

  // Index de l'últim pas amb la part superior per sobre de la línia; si no n'hi ha cap, el primer
  function pasActual(partsSuperiors, linia) {
    let index = 0;
    partsSuperiors.forEach((y, i) => { if (y <= linia) index = i; });
    return index;
  }

  // Index, dins la secció, del pas que es llegeix en aquest tram
  function pasDelTram(tram) {
    const propis = [...tram.querySelectorAll(".pas")];
    const actual = propis[pasActual(propis.map((p) => p.getBoundingClientRect().top), linia())];
    return [...tram.closest("section").querySelectorAll(".pas")].indexOf(actual);
  }

  function inicia(callback) {
    let pendent = false;
    function comprova() {
      pendent = false;
      document.querySelectorAll("section[data-escena] .tram").forEach((tram) => {
        callback(tram.closest("section").dataset.escena, pasDelTram(tram));
      });
    }
    // Com a molt una vegada per fotograma
    function demana() {
      if (pendent) return;
      pendent = true;
      requestAnimationFrame(comprova);
    }
    addEventListener("scroll", demana, { passive: true });
    addEventListener("resize", demana);
    demana();
  }

  return { linia, pasActual, pasDelTram, inicia };
})();

if (typeof module !== "undefined") module.exports = Scroll;
