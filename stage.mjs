import { cpSync, statSync } from "node:fs";
import { measure } from "./tools/size.mjs";
const bytes = measure("dist");
console.log(
  "Site em bytes",
  bytes,
  "HTML portátil em bytes",
  statSync("portable/Quality-Intelligence.html").size,
);
cpSync("dist", "release", { recursive: true });
if (measure("release") !== bytes) throw Error("Tamanho da cópia divergente.");
