import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { version } from "../dist/version.js";
test("versão do produto", () => assert.equal(version, "1.1.0"));
test("integração HTML e módulo compilado", () => {
  assert.match(readFileSync("dist/index.html", "utf8"), /src="app.js"/);
  assert.match(readFileSync("dist/app.js", "utf8"), /version.js/);
});
import { readdirSync } from "node:fs";
test("artefato público restrito ao aplicativo", () => {
  assert.deepEqual(readdirSync("dist").sort(), [
    "app.js",
    "center.js",
    "charts.js",
    "csv.js",
    "demo.js",
    "index.html",
    "insights.js",
    "issues.js",
    "math.js",
    "report.js",
    "store.js",
    "style.css",
    "ui.js",
    "version.js",
  ]);
  for (const file of readdirSync("dist")) {
    const source = readFileSync("dist/" + file, "utf8");
    assert.doesNotMatch(
      source,
      /github_pat_|ghp_[a-zA-Z0-9]{36}|PRIVATE KEY-----|https?:\/\/|mill\.mat/,
    );
  }
});
test("distribuição portátil só recebe pacote após aprovação e por tag", () => {
  const yaml = readFileSync(".github/workflows/quality.yml", "utf8");
  assert.match(
    yaml,
    /portable:\s+needs: checks\s+if: github.ref == 'refs\/tags\/v1.1.0' && github.event_name == 'push'/,
  );
  assert.match(yaml, /publish:\s+needs: checks/);
  assert.ok(
    yaml.indexOf("run: npm run release") <
      yaml.indexOf("path: portable/Quality-Intelligence.html"),
  );
});
