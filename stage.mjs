import { cpSync } from "node:fs";
cpSync("dist", "release", { recursive: true });
