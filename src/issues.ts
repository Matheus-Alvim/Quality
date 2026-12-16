import { type State, type Issue } from "./store.js";
import { esc, option, unique, btn } from "./ui.js";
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
    `<section class="card between"><div><h2>Ocorrências (${list.length})</h2><p>Organize investigações e ações. Vínculos preservam a referência original.</p></div>${btn("new", "Nova ocorrência", "", "primary")}</section>` +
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
  return `<form id="issue" data-index="${index}">${field("problem", "Descrição do problema (obrigatória)", "area")}
<div class="grid"><label>Vínculo opcional<select name="link"><option value="">Sem vínculo</option>${refs.map((v) => option(v, item.link)).join("")}</select></label><label>Status<select name="status">${stages.map((v) => option(v, item.status)).join("")}</select></label></div>
<h3>5 Porquês</h3><p>Registre hipóteses. Confirme cada resposta com evidências antes de concluir.</p>
${[1, 2, 3, 4, 5].map((i) => field("why" + i, i + "º porquê")).join("")}
<div class="grid">${field("hypothesis", "Hipóteses", "area")}${field("proof", "Evidências", "area")}</div>
<h3>Plano de ação · 5W2H</h3><div class="grid">${field("what", "O que fazer?")}${field("reason", "Por quê?")}${field("where", "Onde?")}${field("who", "Responsável")}${field("when", "Prazo", "date")}${field("how", "Como?")}${field("cost", "Quanto custa?")}</div>
<button class="primary">Salvar ocorrência</button></form>`;
}
