import { readdirSync, statSync } from "node:fs";
export function budget(sizes) {
  const n = sizes.reduce((a, b) => a + b, 0);
  if (n > 800000000) throw Error("O site excede 800.000.000 bytes.");
  return n;
}
export function measure(dir) {
  const files = readdirSync(dir, { recursive: true })
    .map((f) => statSync(dir + "/" + f))
    .filter((s) => s.isFile());
  return budget(files.map((s) => s.size));
}
