import test from "node:test";
import assert from "node:assert/strict";
import { prepare } from "../tools/adapter.mjs";
const facts = [
  { id: "valid", n: 4 },
  { id: "above", n: 2 },
];
test("sem modelo preserva Core", async () =>
  assert.equal(await prepare(facts).result, null));
test("adaptador simulado recusa texto livre, comandos e fatos incompatíveis", async () => {
  for (const fake of [
    "execute",
    { id: "valid", n: 3 },
    ["above", "unknown"],
    ["valid", "valid"],
    ["valid"],
    ["above", "valid", "x"],
  ]) {
    assert.equal(await prepare(facts, async () => fake).result, null);
  }
  assert.deepEqual(
    await prepare(facts, async () => ["above", "valid"]).result,
    [facts[1], facts[0]],
  );
});
test("cancelamento simulado libera o adaptador", async () => {
  let stopped = false;
  const task = prepare(
    facts,
    async (_, signal) =>
      new Promise((resolve) =>
        signal.addEventListener("abort", () => {
          stopped = true;
          resolve(["valid", "above"]);
        }),
      ),
  );
  task.cancel();
  assert.equal(await task.result, null);
  assert.equal(stopped, true);
});
