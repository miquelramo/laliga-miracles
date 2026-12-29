const test = require("node:test");
const assert = require("node:assert");
const { avalua } = require("../js/prediccio.js");

test("resposta exacta", () => {
  assert.deepStrictEqual(avalua(6, 6), { encert: true, diferencia: 0 });
});

test("per sobre", () => {
  assert.deepStrictEqual(avalua(10, 6), { encert: false, diferencia: 4 });
});

test("per sota", () => {
  assert.deepStrictEqual(avalua(3, 6), { encert: false, diferencia: -3 });
});
