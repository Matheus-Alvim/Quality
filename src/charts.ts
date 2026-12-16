import { type Row, stats, decimal } from "./math.js";
import { type Base } from "./demo.js";
import { num, esc } from "./ui.js";
export async function origin(b: Base) {
  if (b.demo) return "Demonstração sintética";
  if (b.rows.length === 167 && crypto.subtle) {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify(b.rows)),
    );
    const fingerprint = Array.from(new Uint8Array(bytes), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    if (
      fingerprint ===
      "0f68fc316cf716b5b05f2b82d14c0eca69e326f042c955e1b3ddb984ee5496b1"
    )
      return "Milling Wear · pesquisa";
  }
  return "Base importada";
}
export const context = `<h3>Usinagem e desgaste</h3><p>Usinagem é a retirada de material para dar forma a uma peça. No fresamento, a ferramenta gira e sua aresta se desgasta. Isso pode afetar o acabamento. VB é a largura da faixa desgastada no flanco da ferramenta, medida em milímetros.</p><h3>Como comparar</h3><p>Cada experimento reúne rodadas de corte em ordem. Uma rodada não representa uma duração fixa. O material pode ser aço ou ferro fundido. A profundidade indica quanto se corta em milímetros e o avanço indica o deslocamento por volta.</p><p>Observe mudanças e compare condições semelhantes. Não é possível deduzir causas, custos, defeitos ou vida útil restante. O exemplo é artificial. A pesquisa da UC Berkeley é reconhecida somente pela correspondência com o CSV do conversor oficial do projeto.</p>`;
export function categories(rows: Row[]) {
  const count = new Map<string, number>();
  for (const r of rows)
    if (r.value !== null && r.cells[4])
      count.set(r.cells[4], (count.get(r.cells[4]) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]);
}
export function byGroup(rows: Row[]) {
  const groups = new Map<string, Row[]>();
  for (const r of rows)
    if (r.value !== null) {
      const id = r.cells[0];
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id)!.push(r);
    }
  return groups;
}
function pareto(c: [string, number][]) {
  const total = c.reduce((a, b) => a + b[1], 0);
  let sum = 0;
  return `<h2>Pareto por material</h2><p>Frequência das ${total} leituras válidas com material informado. A linha indica a parcela acumulada. Não representa defeitos.</p><div class="scroll" tabindex="0" role="region" aria-label="Pareto por material"><svg width="${c.length * 52 + 16}" height="160" role="img" aria-label="Barras de frequência e curva acumulada">${c.map(([_, n], i) => `<rect x="${i * 52 + 15}" y="${130 - (106 * n) / c[0][1]}" width="34" height="${(106 * n) / c[0][1]}" rx="4" fill="#2864df"/><text x="${i * 52 + 32}" y="149" text-anchor="middle">${i + 1}</text>`).join("")}<path fill="none" stroke="#a34408" stroke-width="3" d="M6 130 ${c.map(([_, n], i) => `L${i * 52 + 32} ${130 - (120 * (sum += n)) / total}`).join("")}"/></svg></div>${c.map(([m, n], i) => `<div class="between line">${i + 1}. ${esc(m)} <strong>${n} · ${num((100 * (sum = c.slice(0, i + 1).reduce((a, b) => a + b[1], 0))) / total)}% acumulados</strong></div>`).join("")}`;
}
export function analytics(
  rows: Row[],
  view: string,
  plot: string,
  hist: string,
  ring: string,
) {
  const groups = byGroup(rows),
    c = categories(rows);
  const pts = rows
    .filter((r) => r.value !== null && r.cells[5])
    .map((r) => [decimal(r.cells[5]), r.value!]);
  const reasons: Record<string, string> = {
    line: [...groups.values()].some((g) => g.length > 1)
      ? ""
      : "Requer duas leituras no mesmo experimento.",
    bar: groups.size >= 2 ? "" : "Requer dois experimentos válidos.",
    hist: groups.size ? "" : "Requer uma leitura válida.",
    ring: rows.length ? "" : "Requer registros.",
    pareto:
      c.length >= 2 && c.length <= 40
        ? ""
        : "Requer de 2 a 40 materiais com leituras válidas.",
    scatter:
      new Set(pts.map((p) => p[0])).size >= 2
        ? ""
        : "Requer duas profundidades distintas com desgaste medido.",
  };
  const titles: Record<string, string> = {
    line: "Linhas · evolução",
    bar: "Barras · médias",
    hist: "Histograma · distribuição",
    ring: "Rosca · validade",
    pareto: "Pareto · materiais",
    scatter: "Dispersão · profundidade",
  };
  const selected = reasons[view]
    ? Object.keys(reasons).find((k) => !reasons[k])
    : view;
  let graphic = "";
  if (selected === "line") graphic = plot;
  if (selected === "hist") graphic = hist;
  if (selected === "ring") graphic = ring;
  if (selected === "bar") {
    const means = [...groups].map(([g, a]) => ({ g, m: stats(a).mean! }));
    const max = Math.max(...means.map((a) => a.m)) || 1;
    graphic = `<h2>Média por experimento (mm)</h2><p>Compare condições semelhantes.</p>${means.map(({ g, m }) => `<div class="bar">${esc(g)} <b>${num(m)} mm</b><div style="width:${(100 * m) / max}%"></div></div>`).join("")}`;
  }
  if (selected === "pareto") graphic = pareto(c);
  if (selected === "scatter") {
    const maxX = Math.max(...pts.map((p) => p[0])),
      maxY = Math.max(...pts.map((p) => p[1])) || 1;
    graphic = `<h2>Profundidade e desgaste</h2><p>Vertical · VB (mm). Cada ponto é uma leitura com profundidade. Pontos podem coincidir.</p><svg class="plot" viewBox="0 0 320 190" role="img" aria-label="Dispersão de profundidade e desgaste em milímetros"><path d="M45 14V160H300" fill="none" stroke="#576987"/><text x="2" y="16">${num(maxY)}</text><text x="37" y="178">0</text><text x="309" y="178" text-anchor="end">${num(maxX)}</text>${pts.map(([x, y]) => `<circle fill="#245fe6" opacity=".65" r="4" cx="${45 + 250 * (x / maxX)}" cy="${160 - 145 * (y / maxY)}"/>`).join("")}</svg><center>Profundidade (mm)</center><details><summary>Consultar pares de valores</summary>${pts.map(([x, y]) => `<p>${num(x)} mm de profundidade · VB ${num(y)} mm</p>`).join("")}</details>`;
  }
  return `<section class="card"><label>Visualização<select id="view">${Object.keys(
    titles,
  )
    .map(
      (k) =>
        `<option value="${k}" ${k === selected ? "selected" : ""} ${reasons[k] ? "disabled" : ""}>${titles[k]}</option>`,
    )
    .join("")}</select></label>${
    Object.values(reasons).some(Boolean)
      ? `<details><summary>Por que há gráficos indisponíveis?</summary>${Object.keys(
          reasons,
        )
          .filter((k) => reasons[k])
          .map((k) => `<p>${titles[k]} · ${reasons[k]}</p>`)
          .join("")}</details>`
      : ""
  }<div id="visual">${graphic || "Sem medições válidas"}</div></section>`;
}
