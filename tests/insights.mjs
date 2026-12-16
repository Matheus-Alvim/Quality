import test from "node:test";
import assert from "node:assert/strict";
import { interpret } from "../dist/insights.js";
import { validate } from "../dist/math.js";
const series = validate(
  ["0.1", "0.2", "0.3", "0.4", ""].map((v, i) => [
    "A",
    String(i + 1),
    v,
    "mm",
    "",
    "",
    "",
  ]),
);
test("resumo com evidência independente", () => {
  const text = interpret(series, 0.25, [
    { status: "Aberta" },
    { status: "Aberta" },
    { status: "Concluída" },
  ]).join(" ");
  for (const fact of ["4 de 5", "20%", "2 de 4", "50%", "crescente", "2 de 3"])
    assert.ok(text.includes(fact), fact);
});
test("sem inferência em lacunas, dados escassos ou leitura estável", () => {
  for (const a of [
    [],
    series.slice(0, 2),
    [series[0], series[2], series[3]],
    validate([1, 2, 3].map((i) => ["A", String(i), "0", "mm", "", "", ""])),
  ]) {
    assert.doesNotMatch(
      interpret(a, undefined, []).join(" "),
      /crescente|decrescente|NaN|Infinity|acima de/,
    );
  }
});
