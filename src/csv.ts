import { fields } from "./math.js";
import { keys, stages } from "./issues.js";
import { type State } from "./store.js";
import { demo } from "./demo.js";
function fail(): never {
  throw Error("Confira as colunas, aspas e limites do arquivo.");
}
export function parse(text: string) {
  text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const first = text.split("\n", 1)[0].replace(/"(?:[^"]|"")*"/g, "");
  const sep = first.split(";").length > first.split(",").length ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [],
    value = "",
    quoted = false,
    closed = false;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? "\n";
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else value += ch;
    } else if (ch === sep || ch === "\n") {
      row.push(value.trim());
      value = "";
      closed = false;
      if (row.length > 64) fail();
      if (ch === "\n") {
        if (row.length > 1 || row[0]) {
          if (rows.length && row.length !== rows[0].length) fail();
          rows.push(row);
          if (rows.length > 5001) fail();
        }
        row = [];
      }
    } else if (closed) fail();
    else if (ch === '"') {
      if (value) fail();
      quoted = true;
    } else value += ch;
    if (value.length > 256) fail();
  }
  if (
    quoted ||
    rows.length < 2 ||
    rows[0].some((v) => !v) ||
    new Set(rows[0]).size !== rows[0].length
  )
    fail();
  return rows;
}
export function mapRows(rows: string[][], indexes: number[]) {
  const used = indexes.filter((i) => i !== -1);
  if (
    indexes.length !== fields.length ||
    indexes.slice(0, 4).includes(-1) ||
    used.length !== new Set(used).size ||
    used.some((i) => !Number.isInteger(i) || i < 0 || i >= rows[0].length)
  )
    throw Error(
      "Associe os quatro campos obrigatórios a colunas distintas, sem repetições.",
    );
  return rows.slice(1).map((row) => indexes.map((i) => row[i] ?? ""));
}
export function encode(rows: string[][]) {
  return (
    "\uFEFF" +
    [fields, ...rows]
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              (/^[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n")
  );
}
export function restore(text: string): State {
  const s = JSON.parse(text);
  const only = (v: object, k: string[]) =>
    v &&
    Object.keys(v).length === k.length &&
    k.every((key) => Object.hasOwn(v, key));
  const str = (v: unknown) => typeof v === "string" && v.length <= 256;
  if (
    !only(s, ["schema", "base", "issues"]) ||
    s.schema !== 1 ||
    !only(s.base, ["demo", "rows", "name"]) ||
    !str(s.base.name) ||
    !s.base.name ||
    typeof s.base.demo !== "boolean" ||
    !Array.isArray(s.base.rows) ||
    !s.base.rows.length ||
    s.base.rows.length > 5000 ||
    !s.base.rows.every(
      (r: string[]) => Array.isArray(r) && r.length === 7 && r.every(str),
    ) ||
    !Array.isArray(s.issues) ||
    !s.issues.every(
      (a: Record<string, string>) =>
        only(a, keys) &&
        keys.every((k) => typeof a[k] === "string" && a[k].length <= 2000) &&
        a.problem.trim() &&
        stages.includes(a.status),
    )
  )
    fail();
  if (s.base.demo) s.base = demo();
  return s;
}
