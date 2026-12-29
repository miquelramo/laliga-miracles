// Estat de l'explorador a l'adreça: #explora?t=<temporada>&c=<club>. Els enllaços interns (#explorador, #metode…)
// no són estat.
const Estat = (function () {
  const INICIAL = { t: "2019-20", equip: "RCD Espanyol" };
  const PREFIX = "#explora?";

  const esEstat = (hash) => hash.startsWith(PREFIX);

  function escriu({ t, equip }) {
    return `${PREFIX}t=${encodeURIComponent(t)}&c=${encodeURIComponent(equip)}`;
  }

  // Els paràmetres t i c, una vegada cadascun; null si l'adreça està malformada
  function parametres(text) {
    const valors = {};
    for (const part of text.split("&")) {
      const [clau, ...resta] = part.split("=");
      if ((clau !== "t" && clau !== "c") || Object.hasOwn(valors, clau) || !resta.length) return null;
      try {
        valors[clau] = decodeURIComponent(resta.join("="));
      } catch {
        return null;
      }
    }
    return valors;
  }

  // Estat que s'ha d'ensenyar per una adreça. avis: null o {tipus: "no-hi-era" | "no-trobat", club}
  function llegeix(hash, equips) {
    const inicial = (avis) => ({ ...INICIAL, avis });
    if (!esEstat(hash)) return inicial(null);
    const { t, c } = parametres(hash.slice(PREFIX.length)) ?? {};
    if (equips.some((e) => e.t === t && e.equip === c)) return { t, equip: c, avis: null };
    const coneguts = equips.some((e) => e.t === t) && equips.some((e) => e.equip === c);
    // El club només es repeteix a l'avís si és un nom de les dades
    return inicial(coneguts ? { tipus: "no-hi-era", club: c } : { tipus: "no-trobat" });
  }

  // Tria d'una altra temporada: si el club no hi jugava, el que més va superar l'expectativa aquell any
  function canviaTemporada(t, equip, equips) {
    if (equips.some((e) => e.t === t && e.equip === equip)) return { t, equip, avis: null };
    const millor = equips.filter((e) => e.t === t).reduce((a, b) => (b.dif > a.dif ? b : a));
    return { t, equip: millor.equip, avis: { tipus: "canvi-temporada", club: equip, altre: millor.equip } };
  }

  return { esEstat, escriu, llegeix, canviaTemporada };
})();

if (typeof module !== "undefined") module.exports = Estat;
