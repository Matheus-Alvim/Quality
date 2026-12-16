import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, stats, filter, bins } from "../dist/math.js";
const input = ["0,1", "0.2", "0.3", "0.4", "", "-1", "0", "1"].map((v, i) => [
  "A",
  String(i + 1),
  v,
  i === 7 ? "cm" : "mm",
  "Aço",
  "",
  "",
]);
const rows = validate([...input, input[0]]);
test("referência independente", () =>
  assert.deepEqual(stats(rows.slice(0, 4), 0.25), {
    n: 4,
    groups: 1,
    mean: 0.25,
    median: 0.25,
    min: 0.1,
    max: 0.4,
    over: 2,
    percent: 50,
  }));
test("unidade, repetição, ausências e zero", () => {
  assert.deepEqual(
    rows.slice(4).map((r) => r.status),
    ["Ausente", "Inválido", "Válido", "Unidade incompatível", "Duplicado"],
  );
  assert.equal(stats(rows, 0.2).over, 2);
  assert.equal(stats(rows).n, 5);
  assert.equal(stats(rows).median, 0.2);
  assert.equal(stats(rows).over, null);
});
test("filtros e vazio", () => {
  assert.equal(filter(rows, { 0: "A", 4: "Aço" }).length, 9);
  assert.equal(stats(filter(rows, { 0: "B" })).mean, null);
  assert.equal(stats([]).median, null);
});
test("histograma inclui extremos e série constante", () => {
  assert.deepEqual(
    bins([0, 1, 2, 3, 4, 5]).map((b) => b.n),
    [1, 1, 1, 1, 2],
  );
  assert.equal(bins([1, 1])[0].n, 2);
  assert.equal(bins([]).length, 0);
});
test("decimais muito pequenos não viram zero silenciosamente", () => {
  assert.equal(
    validate([["A", "1", "0." + "0".repeat(330) + "1", "mm", "", "", ""]])[0]
      .value,
    null,
  );
});
