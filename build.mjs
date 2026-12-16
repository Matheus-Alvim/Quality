import { rmSync, cpSync } from "node:fs";
import { execFileSync } from "node:child_process";
for (const dir of ["dist", "release"])
  rmSync(dir, { recursive: true, force: true });
execFileSync("tsc", { stdio: "inherit" });
cpSync("public", "dist", { recursive: true });
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const out = await build({
  entryPoints: ["src/app.ts"],
  bundle: true,
  format: "esm",
  write: false,
  charset: "utf8",
});
const js = out.outputFiles[0].text;
const hash = createHash("sha256").update(js).digest("base64");
const html = readFileSync("dist/index.html", "utf8")
  .replace("script-src 'self'", "script-src 'sha256-" + hash + "'")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => "<style>" + readFileSync("dist/style.css", "utf8") + "</style>",
  )
  .replace(
    '<script type="module" src="app.js"></script>',
    () => '<script type="module">' + js + "</script>",
  );
mkdirSync("portable", { recursive: true });
writeFileSync("portable/Quality-Intelligence.html", html);
