import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { budget } from "../tools/size.mjs";
test("orçamento inclui cada arquivo e bloqueia o primeiro byte excedente", () => {
  assert.equal(budget([400000000, 400000000]), 800000000);
  assert.throws(() => budget([800000000, 1]));
});
test("política fechada nas duas distribuições", () => {
  for (const file of [
    "dist/index.html",
    "portable/Quality-Intelligence.html",
  ]) {
    const html = readFileSync(file, "utf8");
    assert.match(
      html,
      /default-src 'none'; script-src '(self|sha256-[A-Za-z0-9+\/=]+)'; style-src 'self' 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'/,
    );
    assert.doesNotMatch(html, /unsafe-eval|<iframe|<object|<embed/);
  }
});
