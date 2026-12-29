// Arrencada: xifres de DADES, prediccions, escenes i scroll.
(function () {
  const ref = DADES.referencia;

  // Xifres citades al text
  const xifres = { correlacio: Escenes.format(ref.correlacio, 2), prob_algun: Escenes.format(ref.prob_algun * 100) };
  document.querySelectorAll("[data-xifra]").forEach((el) => { el.textContent = xifres[el.dataset.xifra]; });

  // Respostes de les prediccions
  const reals = {
    campio_mes_car: ref.campio_mes_car,
    favorit_global: Math.round(ref.favorit_global * 100),
    prob_algun: Math.round(ref.prob_algun * 100),
  };
  document.querySelectorAll(".prediccio").forEach((el) => {
    Prediccio.munta(el, {
      pregunta: el.querySelector(".pregunta").textContent,
      min: Number(el.dataset.min),
      max: Number(el.dataset.max),
      unitat: el.dataset.unitat,
      real: reals[el.dataset.real],
      explicacio: el.querySelector(".resposta").innerHTML,
    });
  });

  Escenes.inicia();
  Scroll.inicia(Escenes.mostra);
})();
