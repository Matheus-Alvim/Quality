import { stats, type Row } from "./math.js";
import { byGroup } from "./charts.js";
import { esc, num, btn } from "./ui.js";
import { type Issue } from "./store.js";

export function interpret(
  rows: Row[],
  limit: number | undefined,
  issues: Issue[],
) {
  const s = stats(rows, limit);
  const missing = rows.filter((r) => r.status === "Ausente").length;
  const summary = `${s.n} de ${rows.length} leituras válidas. ${s.n ? "Desgaste médio de " + num(s.mean) + " mm." : "Sem dados para calcular o desgaste."}`;
  const notes: string[] = [];
  if (rows.length)
    notes.push(
      `${missing} ausentes (${num((100 * missing) / rows.length)}% dos registros). ${rows.length - s.n - missing} inválidos ou repetidos.`,
    );
  if (s.over !== null)
    notes.push(
      `${s.over} de ${s.n} acima de ${num(limit!)} mm (${num(s.percent)}%).`,
    );
  else if (s.n) notes.push("Sem limite pessoal para avaliar ultrapassagens.");
  const groups = [...byGroup(rows)]
    .map(([id, group]) => ({
      id,
      mean: stats(group).mean!,
      group: group.sort((a, b) => +a.cells[1] - +b.cells[1]),
    }))
    .sort((a, b) => a.mean - b.mean);
  if (groups.length > 1) {
    const a = groups[0],
      b = groups.at(-1)!;
    if (num(a.mean) !== num(b.mean))
      notes.push(
        `As médias variam de ${num(a.mean)} mm (${a.id}) a ${num(b.mean)} mm (${b.id}). Os grupos podem ter condições diferentes.`,
      );
  }
  for (const { group, id } of groups) {
    const last = group.slice(-3);
    if (
      last.length < 3 ||
      last.some(
        (r, i) =>
          +r.cells[1] !== +last[0].cells[1] + i ||
          r.cells.slice(4).join("|") !== last[0].cells.slice(4).join("|"),
      )
    )
      continue;
    const [x, y, z] = last.map((r) => r.value!);
    const direction =
      x < y && y < z ? "crescente" : x > y && y > z ? "decrescente" : "";
    if (direction) {
      notes.push(
        `${id} apresenta sequência ${direction} nas últimas três leituras consecutivas (${last.map((r) => num(r.value)).join(" → ")} mm).`,
      );
      break;
    }
  }
  const count = new Map<string, number>();
  for (const a of issues) count.set(a.status, (count.get(a.status) ?? 0) + 1);
  const top = [...count].sort((a, b) => b[1] - a[1])[0];
  if (issues.length > 1 && top[1] > issues.length / 2)
    notes.push(
      `${top[1]} de ${issues.length} ocorrências locais estão em “${top[0]}” (todas as bases, sem filtros).`,
    );
  notes.push("A análise não confirma causas nem prevê falhas.");
  const next = !s.n
    ? "Revise os filtros e as unidades."
    : s.over
      ? "Confira as condições e as medições acima do limite antes de abrir uma ocorrência."
      : rows.length > s.n
        ? "Revise os registros excluídos antes de comparar os experimentos."
        : "Verifique as leituras por rodada e compare condições semelhantes.";
  return [summary, notes.join(" "), next];
}
export function insights(
  rows: Row[],
  limit: number | undefined,
  issues: Issue[],
  source: string,
) {
  const labels = [
    "Resumo executivo",
    "Pontos de atenção",
    "Próximos passos sugeridos",
  ];
  const parts = interpret(rows, limit, issues);
  const evidence = [...byGroup(rows)]
    .map(
      ([g, a]) =>
        `<p>${esc(g)} · ${a.length} válidas · média ${num(stats(a).mean)} mm · ${a
          .sort((x, y) => +x.cells[1] - +y.cells[1])
          .map((r) => "R" + esc(r.cells[1]) + " = " + num(r.value))
          .join(" · ")}</p>`,
    )
    .join("");
  const copy =
    source +
    "\nRegras locais, sem IA generativa.\n" +
    labels.map((l, i) => l + "\n" + parts[i]).join("\n\n");
  return `<div id="insights" tabindex="-1"><p>Quality Insights Core · regras locais, sem IA generativa</p>${parts.map((p, i) => `<h3>${labels[i]}</h3><p>${esc(p)}</p>`).join("")}
 <details><summary>Consultar evidências</summary><div id="evidence"><p>${esc(source)} · VB em mm por rodada. A proporção de ausentes usa todas as linhas filtradas. A de ultrapassagens considera apenas leituras válidas. Consulte a tabela em Análise no modo Especialista para conferir exclusões.</p>${evidence}</div></details>
 ${btn("copy", "Copiar resumo")}<label hidden id="manual">Selecione e copie o texto<textarea readonly id="copyText">${esc(copy)}</textarea></label></div>`;
}
