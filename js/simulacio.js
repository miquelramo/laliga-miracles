// Torna a jugar tots els partits sortejant cada resultat amb les probabilitats de les quotes.
const Simulacio = (function () {
  // Diferència punts - esperats de cada equip-temporada. `aleatori` és una funció com Math.random
  function temporades(partits, aleatori) {
    const equips = new Map();
    const troba = (t, equip) => {
      const clau = t + "|" + equip;
      if (!equips.has(clau)) equips.set(clau, { t, equip, punts: 0, esperats: 0 });
      return equips.get(clau);
    };
    for (const p of partits) {
      const local = troba(p.t, p.local);
      const visitant = troba(p.t, p.visitant);
      local.esperats += 3 * p.pl + p.pe;
      visitant.esperats += 3 * p.pv + p.pe;
      const u = aleatori() * (p.pl + p.pe + p.pv); // arrodonides, no sempre sumen 1
      if (u < p.pl) local.punts += 3;
      else if (u < p.pl + p.pe) {
        local.punts += 1;
        visitant.punts += 1;
      } else visitant.punts += 3;
    }
    const decima = (v) => Math.round(v * 10) / 10;
    return [...equips.values()].map(({ t, equip, punts, esperats }) =>
      ({ t, equip, dif: decima(punts - decima(esperats)) }));
  }

  // Generador amb llavor (mulberry32): la mateixa llavor dona la mateixa seqüència
  function llavor(n) {
    let estat = n >>> 0;
    return () => {
      estat = (estat + 0x6D2B79F5) >>> 0;
      let v = Math.imul(estat ^ (estat >>> 15), estat | 1);
      v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
  }

  return { temporades, llavor };
})();

if (typeof module !== "undefined") module.exports = Simulacio;
