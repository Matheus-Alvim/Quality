import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "../dist/math.js";
import { categories, origin } from "../dist/charts.js";
test("Pareto exclui duplicatas e categorias sem material", () => {
  const rows = validate(
    ["A", "B", "B", "", "A"].map((m, i) => [
      "E",
      String(i === 4 ? 1 : i + 1),
      "0.1",
      "mm",
      m,
      "",
      "",
    ]),
  );
  assert.deepEqual(categories(rows), [
    ["B", 2],
    ["A", 1],
  ]);
});
test("nome do arquivo não identifica pesquisa", async () => {
  assert.equal(
    await origin({ demo: false, name: "mill.csv", rows: [] }),
    "Base importada",
  );
});
