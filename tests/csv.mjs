import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, mapRows, encode, restore } from "../dist/csv.js";
import { demo } from "../dist/demo.js";
test("CSV alternativo, decimais, aspas e mapeamento", () => {
  const parsed = parse('seq;linha;u;leitura\r\n2;"A;""B";mm;0,42');
  assert.deepEqual(mapRows(parsed, [1, 0, 3, 2, -1, -1, -1]), [
    ['A;"B', "2", "0,42", "mm", "", "", ""],
  ]);
  assert.throws(() => mapRows(parsed, [0, 0, 2, 3, -1, -1, -1]));
  assert.throws(() => mapRows(parsed, [0, 1, 2, -1, -1, -1, -1]));
});
test("estrutura malformada", () => {
  for (const v of ["", "a,b\n1", "a,a\n1,2", 'a,b\n"1,2', 'a,b\n"a"x,1', "a,b"])
    assert.throws(() => parse(v));
});
test("exportação e proteção de fórmulas", () => {
  assert.ok(encode([["=1+1"]]).includes("'=1+1"));
  assert.deepEqual(parse(encode(demo().rows)).slice(1), demo().rows);
});
test("backup validado", () => {
  const v = { schema: 1, base: demo(), issues: [] };
  assert.deepEqual(restore(JSON.stringify(v)), v);
  assert.throws(() => restore("{}"));
  assert.throws(() => restore(JSON.stringify({ ...v, issues: [{}] })));
});
