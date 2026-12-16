import { analytics, byGroup } from "./charts.js";
import { type Row, type Filters, stats, bins, filter } from "./math.js";
import { btn, icon, esc, num, option, unique } from "./ui.js";
const palette = [
  "#245fe6",
  "#009788",
  "#8554db",
  "#ee8628",
  "#bd426f",
  "#447783",
];
const colors = ["#2563eb", "#098478", "#7848c2", "#c06412"];
const labels = [
  "Experimento",
  "Rodada",
  "Desgaste (mm)",
  "Unidade",
  "Material",
  "Profundidade (mm)",
  "Avanço (mm/volta)",
];
export function selectors(rows: Row[], f: Filters) {
  const active = Object.values(f).filter(Boolean).length;
  return `<details id="filters" ><summary>${icon("filter")} Filtros ${active ? "· " + active + " ativos" : ""}</summary><section class="filters card">${[
    0, 4, 5, 6,
  ]
    .map(
      (k) =>
        `<label>${labels[k]}<select id="f${k}" data-filter="${k}"><option value="">${"Todos"}</option>${unique(
          rows.map((r) => r.cells[k]),
        )
          .map((v) => option(v, f[k], k > 4 ? v.replace(".", ",") : v))
          .join("")}</select></label>`,
    )
    .join(
      "",
    )}${btn("reset", "Limpar filtros", "cycle", "text")}</section></details>`;
}
const empty = '<p class="empty">Sem medições válidas</p>';
function chart(rows: Row[], limit?: number) {
  const valid = rows.filter((r) => r.value !== null);
  if (!valid.length) return empty;
  const groups = unique(valid.map((r) => r.cells[0]));
  const steps = valid.map((r) => +r.cells[1]),
    first = Math.min(...steps),
    last = Math.max(...steps);
  const max = Math.max(...valid.map((r) => r.value!), limit || 0) || 1;
  const top = max < 0.01 || max > 1e10 ? max : Math.ceil(max * 10) / 10;
  const w = innerWidth < 600 ? 310 : innerWidth < 1120 ? 560 : 660;
  const x = (i: number) =>
    first === last ? w / 2 : 44 + (w - 60) * ((i - first) / (last - first));
  const y = (v: number) => 215 - 195 * (v / top);
  let svg = "";
  for (let i = 0; i <= 5; i++) {
    const v = top * (i / 5);
    svg += `<path d="M44 ${y(v)}H${w - 12}" stroke="#e1e7f0" stroke-dasharray="4 4"/><text x="36" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`;
  }
  const ticks = Math.min(last - first, w < 400 ? 5 : 11);
  for (let i = 0; i <= ticks; i++) {
    const t = first + Math.round((i / (ticks || 1)) * (last - first));
    svg += `<text x="${x(t)}" y="238" text-anchor="middle">${t}</text>`;
  }
  if (limit !== undefined)
    svg += `<path d="M44 ${y(limit)}H${w - 12}" stroke="#b42318" stroke-dasharray="6 3"/>`;
  const series = groups.slice(0, 6);
  const legend = series
    .map((g, i) => {
      const color = palette[i],
        dash = ["none", "9 4", "3 3", "12 4 3 4", "5 5", "15 5"][i];
      let prev: Row | undefined;
      for (const r of valid
        .filter((r) => r.cells[0] === g)
        .sort((a, b) => +a.cells[1] - +b.cells[1])) {
        const t = +r.cells[1],
          v = r.value!;
        if (prev && +prev.cells[1] === t - 1)
          svg += `<path data-series="${i}" stroke-dasharray="${dash}" stroke="${color}" stroke-width="2.6" d="M${x(t - 1)} ${y(prev.value!)} L${x(t)} ${y(v)}"/>`;
        svg += `<circle cx="${x(t)}" cy="${y(v)}" r="3.6" fill="${color}" stroke="white" stroke-width="1.3"><title>${esc(g)} · Rodada ${t} · ${num(v)} mm</title></circle>`;
        prev = r;
      }
      return `<span><svg aria-hidden="true" width="24" height="10"><path stroke-width="3" stroke="${color}" stroke-dasharray="${dash}" d="M0 5h24"/></svg> ${esc(g)}</span>`;
    })
    .join("");
  return `<div class="legend">${legend}</div>${groups.length > 6 ? "<p>Primeiros 6 experimentos válidos. Filtre para ver os demais.</p>" : ""}<svg class="plot" role="img" aria-label="Desgaste em milímetros por rodada. Valores na tabela da Análise de processos." viewBox="0 0 ${w} 249">${svg}</svg><center>Rodada</center>`;
}
function quality(rows: Row[], n: number) {
  const missing = rows.filter((r) => r.status === "Ausente").length;
  const p = rows.length ? (100 * n) / rows.length : 0;
  return `<section class="card"><h2>Qualidade dos dados</h2><p>Validade dos registros filtrados</p>
<div class="ring" style="--p:${p}%;--m:${rows.length ? p + (100 * missing) / rows.length : 0}%"><div><b>${rows.length ? num(+p.toFixed(1)) + "%" : "—"}</b>válidos</div></div>
${["Válidos", "Ausentes", "Inválidos ou duplicados"].map((l, i) => `<div class="between line"><span><i style="background:${["#2664ed", "#f4a12d", "#ccd6e6"][i]}"></i>${l}</span><strong>${[n, missing, rows.length - n - missing][i]}</strong></div>`).join("")}</section>`;
}
export function table(rows: Row[], limit?: number) {
  return `<p>Deslize a tabela para consultar todas as colunas.</p><div class="scroll" tabindex="0" role="region" aria-label="Tabela de medições"><table><thead><tr>${[...labels, "Validação"].map((v) => `<th>${v}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.cells.map((v) => `<td>${esc(v) || "—"}</td>`).join("")}<td>${r.value !== null && limit !== undefined && r.value > limit ? "Acima do limite" : r.status}</td></tr>`).join("")}</tbody></table></div>`;
}
export const help = `<h3>Como ler os indicadores</h3><p>Experimentos são grupos distintos com ao menos uma medição válida. Medições válidas são leituras de desgaste de flanco em milímetros com chave, unidade e condições aceitas. Ausentes são leituras em branco em linhas elegíveis. Os demais descartes incluem duplicidades. A taxa de validade divide linhas válidas pelo total filtrado, sem avaliar a precisão do instrumento.</p><p>A média soma as leituras válidas e divide pela quantidade. Grupos maiores pesam mais. A mediana é o centro dos valores ordenados ou a média do par central. Mínimo e máximo são os extremos observados, sem indicar tolerância.</p><p>Rodada indica ordem, não duração. Interrupções indicam lacunas. Compare grupos com condições semelhantes pelos filtros. Diferenças não demonstram causalidade ou falha. O histograma conta leituras por faixa, inclui o início e só inclui o fim na última faixa.</p>`;
export function report(
  all: Row[],
  f: Filters,
  analysis: boolean,
  limit?: number,
  specialist = false,
  view = "line",
) {
  const rows = filter(all, f),
    s = stats(rows, limit);
  const plot = `<section class="card"><div class="between"><h2>Evolução do desgaste</h2>${btn("help", "", "info", "hint").replace("<button", '<button aria-label="Entender indicadores"')}</div><p>Desgaste de flanco (VB) em mm por rodada</p>${chart(rows, limit)}<details><summary>Valores por rodada</summary>${[...byGroup(rows)].map(([g, a]) => `<p>${esc(g)} · ${a.map((r) => esc(r.cells[1]) + " → " + num(r.value) + " mm").join(" · ")}</p>`).join("")}</details></section>`;
  const kpis = analysis
    ? ["Média", "Mediana", "Mínimo", "Máximo"]
    : [
        "Experimentos",
        "Medições válidas",
        "Desgaste médio",
        "Registros excluídos",
      ];
  const cards = `<div class="kpis">${kpis.map((l, i) => `<button data-act="help" class="card kpi" style="--tone:${colors[i]}"><span class="tile">${icon(["layers", "pulse", "ruler", "warn"][i])}</span>${l}<strong id="${i === 1 && !analysis ? "valid" : "k" + i}">${num((analysis ? [s.mean, s.median, s.min, s.max] : [s.groups, s.n, s.mean, rows.length - s.n])[i])}${(analysis || i === 2) && s.n ? "<small> mm</small>" : ""}</strong></button>`).join("")}</div>`;
  const summary = `<section class="brief"><h2>Desgaste da ferramenta</h2><p>${s.n ? `${s.n} de ${rows.length} leituras válidas. ${s.over === null ? "Sem limite definido." : s.over + " acima de " + num(limit!) + " mm."} ${rows.length > s.n ? "Confira os registros excluídos." : "Compare as rodadas do mesmo experimento."} Desgaste não mede defeitos.` : "Sem medições válidas. Revise os filtros e a unidade."}</p></section>`;
  const base =
    selectors(all, f) +
    (specialist
      ? '<details class="card"><summary>Fórmulas e critérios</summary>' +
        help +
        "<p>Validade = válidos ÷ registros × 100. Acima do limite = VB maior que o valor pessoal. A primeira chave experimento e rodada prevalece. Leituras ausentes, duplicadas, inválidas ou fora de mm não entram no cálculo.</p></details>"
      : summary) +
    cards;
  if (!analysis)
    return (
      base +
      `<div class="panels dashboard">${plot}${quality(rows, s.n)}</div>${btn("analyze", "Explorar análise de processos →", "", "text")}`
    );
  const b = bins(rows.flatMap((r) => (r.value === null ? [] : [r.value])));
  const peak = Math.max(...b.map((v) => v.n));
  const hist = `<section class="card" id="hist"><h2>Histograma</h2><p>Quantidade por faixa de desgaste (mm)</p>${b.map((v) => `<div class="bar">${num(v.start)} a ${num(v.end)} <b>${v.n}</b><div style="width:${(v.n / peak) * 100}%"></div></div>`).join("") || empty}</section>`;
  const groups = byGroup(rows);
  return (
    base +
    `<section class="card"><form id="boundary" class="inline"><label>Limite pessoal (mm)<input id="limit" inputmode="decimal" placeholder="Sem limite" value="${limit ?? ""}"></label><button class="primary">Aplicar</button>${btn("clear", "Remover")}<strong id="above">${s.over === null ? "Sem avaliação" : s.over + " de " + s.n + " acima (" + num(s.percent) + "%)"}</strong></form><p>Somente leituras estritamente maiores. A linha tracejada é uma referência sua, sem caráter oficial ou contagem de defeitos.</p></section>
` +
    analytics(rows, view, plot, hist, quality(rows, s.n)) +
    (specialist
      ? `${view !== "hist" ? hist : ""}
<section class="card"><h2>Comparação por experimento</h2><p>Filtre condições equivalentes antes de comparar as médias.</p>${[...groups].map(([g, a]) => `<div class="between line"><strong>${esc(g)}</strong>${a.length} válidas · média ${num(stats(a).mean)} mm</div>`).join("") || empty}</section>
<section class="card"><h2>Registros filtrados (${rows.length})</h2>${table(rows, limit)}</section>`
      : "")
  );
}
