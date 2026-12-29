const test = require("node:test");
const assert = require("node:assert");
const { pasActual } = require("../js/scroll.js");

test("tots els passos per sota de la línia: el primer", () => {
  assert.strictEqual(pasActual([700, 1100, 1500], 600), 0);
});

test("la línia entre el segon i el tercer: el segon", () => {
  assert.strictEqual(pasActual([-300, 200, 900], 600), 1);
});

test("tots els passos per sobre: l'últim", () => {
  assert.strictEqual(pasActual([-900, -500, -100], 600), 2);
});
