// Prediccions: control lliscant, «Comprova» i «Mostra la resposta». No es desa res.
const Prediccio = (function () {
  let comptador = 0;

  function avalua(resposta, real) {
    const diferencia = resposta - real;
    return { encert: diferencia === 0, diferencia };
  }

  // El veredicte es distingeix pel símbol i pel text, no pel color
  function veredicte(resposta, real, unitat) {
    const { encert, diferencia } = avalua(resposta, real);
    if (encert) return { simbol: "✓", text: "Exacte." };
    const quant = Math.abs(diferencia) + (unitat === "%" ? (Math.abs(diferencia) === 1 ? " punt" : " punts") : "");
    const dit = resposta + (unitat === "%" ? " %" : "");
    return diferencia > 0
      ? { simbol: "▲", text: `Per sobre: has dit ${dit}, ${quant} més que la xifra real.` }
      : { simbol: "▼", text: `Per sota: has dit ${dit}, ${quant} menys que la xifra real.` };
  }

  function crea(etiqueta, atributs, text) {
    const el = document.createElement(etiqueta);
    for (const [nom, valor] of Object.entries(atributs || {})) el.setAttribute(nom, valor);
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Quan es coneix la resposta, l'element rep data-revelada i emet l'esdeveniment «revelada»
  function munta(element, { pregunta, min, max, unitat, real, explicacio }) {
    const id = "prediccio-" + (++comptador);
    const etiqueta = crea("label", { class: "pregunta", for: id }, pregunta);
    const xifra = crea("output", { class: "aposta", for: id, "aria-hidden": "true" });
    const control = crea("input", { id, type: "range", min, max, step: 1, value: min });
    const botons = crea("div", { class: "botons" });
    const comprova = crea("button", { type: "button", class: "principal" }, "Comprova");
    const mostra = crea("button", { type: "button" }, "Mostra la resposta");
    const resultat = crea("div", { class: "resultat", role: "status" });
    botons.append(comprova, mostra);
    element.replaceChildren(etiqueta, xifra, control, botons, resultat);

    function escriu() {
      const valor = control.value + (unitat ? " " + unitat : "");
      xifra.textContent = valor;
      control.setAttribute("aria-valuetext", valor);
    }

    function revela(resposta) {
      const parts = [];
      if (resposta !== null) {
        const v = veredicte(resposta, real, unitat);
        const p = crea("p", { class: "veredicte" });
        p.append(crea("span", { "aria-hidden": "true" }, v.simbol + " "), v.text);
        parts.push(p);
      }
      const p = crea("p");
      p.innerHTML = explicacio; // HTML propi de la pàgina
      parts.push(p);
      resultat.replaceChildren(...parts);
      if (!element.dataset.revelada) {
        element.dataset.revelada = "si";
        element.dispatchEvent(new CustomEvent("revelada", { bubbles: true }));
      }
    }

    control.addEventListener("input", escriu);
    comprova.addEventListener("click", () => revela(Number(control.value)));
    mostra.addEventListener("click", () => revela(null));
    escriu();
  }

  return { avalua, munta };
})();

if (typeof module !== "undefined") module.exports = Prediccio;
