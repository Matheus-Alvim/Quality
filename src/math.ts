export type Row = { cells: string[]; status: string; value: number | null };
export type Filters = Record<number, string>;
export const fields = [
  "experimento",
  "rodada",
  "desgaste",
  "unidade",
  "material",
  "profundidade",
  "avanco",
];
export const decimal = (s: string) =>
  /^\d+(?:[.,]\d+)?$/.test(s) &&
  Number.isFinite(Number(s.replace(",", "."))) &&
  (!/[1-9]/.test(s) || Number(s.replace(",", ".")) > 0)
    ? Number(s.replace(",", "."))
    : NaN;
export function validate(data: string[][]): Row[] {
  const seen = new Set<string>();
  return data.map((cells) => {
    const [id, run, v, u, , doc, feed] = cells;
    const key = JSON.stringify([id, Number(run)]);
    const bad =
      !id || !/^\d+$/.test(run) || !Number.isSafeInteger(+run) || +run < 1;
    const status = bad
      ? "Inválido"
      : seen.has(key)
        ? "Duplicado"
        : u !== "mm"
          ? "Unidade incompatível"
          : [doc, feed].some((x) => x && isNaN(decimal(x)))
            ? "Inválido"
            : !v
              ? "Ausente"
              : isNaN(decimal(v))
                ? "Inválido"
                : "Válido";
    if (!bad) seen.add(key);
    return { cells, status, value: status === "Válido" ? decimal(v) : null };
  });
}
export const filter = (rows: Row[], filters: Filters) =>
  rows.filter((r) =>
    Object.entries(filters).every(([k, v]) => !v || r.cells[+k] === v),
  );
export function stats(rows: Row[], limit?: number) {
  const valid = rows.filter((r) => r.value !== null);
  const a = valid.map((r) => r.value!).sort((a, b) => a - b),
    n = a.length;
  const over =
    limit === undefined || !n ? null : a.filter((v) => v > limit).length;
  return {
    n,
    groups: new Set(valid.map((r) => r.cells[0])).size,
    mean: n ? a.reduce((s, v) => s + v / n, 0) : null,
    median: n
      ? a[Math.floor((n - 1) / 2)] / 2 + a[Math.floor(n / 2)] / 2
      : null,
    min: a[0] ?? null,
    max: a[n - 1] ?? null,
    over,
    percent: over === null ? null : (100 * over) / n,
  };
}
export function bins(a: number[]) {
  if (!a.length) return [];
  const lo = Math.min(...a),
    hi = Math.max(...a),
    count = lo === hi ? 1 : 5;
  const edge = (i: number) => (i === count ? hi : lo + (hi - lo) * (i / count));
  const result = Array.from({ length: count }, (_, i) => ({
    start: edge(i),
    end: edge(i + 1),
    n: 0,
  }));
  for (const x of a) (result.find((b) => x < b.end) ?? result[count - 1]).n++;
  return result;
}
