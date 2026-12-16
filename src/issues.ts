import { type State, type Issue } from "./store.js";
import { el, dialog, esc, option, unique, btn } from "./ui.js";
export const stages = ["Aberta", "Em investigação", "Em execução", "Concluída"];
export const keys = [
  "problem",
  "link",
  "status",
  "why1",
  "why2",
  "why3",
  "why4",
  "why5",
  "hypothesis",
  "proof",
  "what",
  "reason",
  "where",
  "who",
  "when",
  "how",
  "cost",
];
export function issues(list: Issue[]) {
  return (
    `<section class="card between"><div><h2>Ocorrências (${list.length})</h2><p>Organize investigações e ações. Vínculos preservam a referência original.</p></div>${btn("example", "Ver exemplo fictício")}${btn("new", "Nova ocorrência", "", "primary")}</section>` +
    (list
      .map(
        (a, i) =>
          `<article class="card"><span class="badge">${esc(a.status)}</span><h3>${esc(a.problem)}</h3><p>${esc(a.link || "Sem vínculo")}</p><p>Ação · ${esc(a.what || "A definir")}</p><p>Responsável · ${esc(a.who || "A definir")}　 Prazo · ${esc(a.when.split("-").reverse().join("/") || "A definir")}</p><div class="inline">${btn("edit" + i, "Editar")}${btn("delete" + i, "Excluir", "", "danger")}</div></article>`,
      )
      .join("") ||
      '<section class="card empty">Nenhuma ocorrência registrada.</section>')
  );
}
export function editor(state: State, index: number) {
  const item = state.issues[index] || {};
  const { base } = state;
  const refs = unique([
    item.link,
    ...base.rows.flatMap(([g, t]) =>
      g
        ? [
            base.name + " · Experimento " + g,
            base.name + " · Experimento " + g + " · Rodada " + t,
          ]
        : [],
    ),
  ]);
  function field(name: string, label: string, type = "text") {
    const v = esc(item[name] || "");
    return `<label>${label}${type === "area" ? `<textarea name="${name}" maxlength="2000" ${name === "problem" ? "required" : ""}>${v}</textarea>` : `<input type="${type}" name="${name}" maxlength="2000" value="${v}">`}</label>`;
  }
  return `<form id="issue" data-index="${index}"><h3 tabindex="-1" id="step">1 de 4 · Identificar</h3><section><p>Descreva onde e em que situação o problema apareceu.</p>${field("problem", "Descrição do problema (obrigatória)", "area")}
<div class="grid"><label>Vínculo opcional<select name="link"><option value="">Sem vínculo</option>${refs.map((v) => option(v, item.link)).join("")}</select></label><label>Status<select name="status">${stages.map((v) => option(v, item.status)).join("")}</select></label></div>
</section><section hidden>
<h3>5 Porquês</h3><p>Pergunte por que aconteceu. Use a resposta para aprofundar a próxima pergunta. Pare quando faltarem informações. Hipóteses precisam de confirmação.</p>
${[1, 2, 3, 4, 5].map((i) => `<div class="why" ${i > 1 && !item["why" + i] ? "hidden" : ""}>${field("why" + i, i + "º porquê")}</div>`).join("")}
${btn("why", "Adicionar porquê", "", "text")}
${field("hypothesis", "Hipóteses", "area")}${field("proof", "Evidências", "area")}</section>
<section hidden><h3>Plano de ação · 5W2H</h3><p>Deixe em branco o que ainda precisa definir.</p>
${plan.map(([key, label, hint]) => field(key, label + " · " + hint, key === "when" ? "date" : "text")).join("")}</section>
<section id="review" hidden></section>
<div class="between"><button type="button" hidden data-act="back">Voltar</button>${btn("next", "Continuar", "", "primary")}<button id="finish" hidden class="primary">Salvar ocorrência</button></div></form>`;
}
const plan = [
  ["what", "O que fazer?", "Descreva a ação"],
  ["reason", "Por quê?", "Indique o objetivo"],
  ["where", "Onde?", "Local ou processo"],
  ["who", "Responsável", "Quem executa"],
  ["when", "Prazo", "Quando concluir"],
  ["how", "Como?", "Etapas da execução"],
  ["cost", "Quanto custa?", "Estimativa com moeda"],
];
function summary(a: Issue) {
  const labels = [
    "Problema",
    "Vínculo",
    "Status",
    ...[1, 2, 3, 4, 5].map((i) => i + "º porquê"),
    "Hipóteses",
    "Evidências",
    ...plan.map((p) => p[1]),
  ];
  return keys
    .map(
      (k, i) =>
        `${k === "what" ? "<h3>Plano · 5W2H</h3>" : ""}<p><strong>${labels[i]}</strong><br>${esc(k === "when" && a[k] ? a[k].split("-").reverse().join("/") : a[k] || "A definir")}</p>`,
    )
    .join("");
}
export const example = summary(
  Object.fromEntries(
    keys.map((k, i) => [
      k,
      [
        "Fictício · Falta de leitura na bancada de treinamento",
        "Simulação de treinamento",
        "Em investigação",
        "Leitura não anotada",
        "Ficha indisponível",
        "Impressão pendente",
        "Fila da impressora parada",
        "Alerta não verificado",
        "Possível falha na rotina de conferência",
        "Ficha vazia e fila parada no exercício simulado",
        "Revisar conferência",
        "Evitar lacunas",
        "Bancada de treinamento",
        "Equipe do exercício",
        "2030-05-10",
        "Testar checklist antes do corte",
        "A estimar no exercício",
      ][i],
    ]),
  ),
);
export function advance(action: string) {
  const form = el<HTMLFormElement>("#issue");
  let step = Number(form.dataset.step || 0);
  if (action === "why") {
    const next = form.querySelector<HTMLElement>(".why[hidden]");
    if (next) {
      next.hidden = false;
      next.querySelector("input")!.focus();
    }
    el("[data-act=why]").hidden = !form.querySelector(".why[hidden]");
    return;
  }
  if (
    action === "next" &&
    !step &&
    (!form.reportValidity() ||
      !el<HTMLInputElement>("[name=problem]").value.trim())
  )
    return;
  step += action === "next" ? 1 : -1;
  if (step < 0 || step > 3) return;
  form.dataset.step = String(step);
  form.querySelectorAll("section").forEach((s, i) => (s.hidden = i !== step));
  el("#step").textContent =
    step +
    1 +
    " de 4 · " +
    ["Identificar", "Investigar", "Planejar", "Revisar e acompanhar"][step];
  el("[data-act=back]").hidden = step === 0;
  el("[data-act=next]").hidden = step === 3;
  el("[data-act=why]").hidden = !form.querySelector(".why[hidden]");
  el("#finish").hidden = step !== 3;
  if (step === 3)
    el("#review").innerHTML = summary(
      Object.fromEntries(
        [...new FormData(form)].map(([k, v]) => [k, String(v).trim()]),
      ),
    );
  el("#step").focus();
  dialog().scrollTop = 0;
}
