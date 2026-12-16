import { insights } from "./insights.js";
import { filter } from "./math.js";
let generated = false;
import { origin, context } from "./charts.js";
let specialist = false,
  view = "line";
import { center, handle, load, invalidate } from "./center.js";
import { version } from "./version.js";
import { access, initial, type State } from "./store.js";
import { issues, editor, advance, example } from "./issues.js";
import { validate, decimal, type Filters } from "./math.js";
import { report, help } from "./report.js";
import { el, btn, esc, modal, dialog, icon, notify } from "./ui.js";
document.body.dataset.version = version;
let state = initial(),
  temporary = false;
let busy = false;
async function save(next: State, message: string, erase = false) {
  if (busy) return;
  busy = true;
  try {
    if (!temporary || erase) await access(erase ? null : next);
    state = next;
    generated = false;
    dialog().close();
    dialog().replaceChildren();
    render();
    notify(message);
  } catch {
    alert("Não foi possível gravar. Verifique o armazenamento do navegador.");
  } finally {
    busy = false;
  }
}
let f: Filters = {},
  limit: number | undefined;
const names = [
  "Visão geral",
  "Análise de processos",
  "Melhoria contínua",
  "Central de dados",
  "Sobre",
];
let page = 0;
const about = `<section class="card prose"><h2>Quality Intelligence · ${version}</h2><p>Portfólio de Matheus Alvim em gestão da qualidade, processos, análise de dados e automação. O objetivo é transformar leituras de usinagem em investigações e ações documentadas por regras transparentes.</p><p>Projeto independente de portfólio profissional. Utiliza como estudo de caso dados de pesquisa disponibilizados pelo NASA Prognostics Data Repository. Não possui vínculo, aprovação ou endosso da NASA ou da UC Berkeley.</p><p>A. Agogino e K. Goebel (2007). BEST Lab, UC Berkeley. Milling Data Set. NASA Prognostics Data Repository, NASA Ames Research Center, Moffett Field, CA.</p><p>A demonstração é sintética. Consulte DATA_SOURCES.md para obter e converter a base de pesquisa localmente.</p><h3>Privacidade e interpretação</h3><p>O processamento é local. Os resumos aplicam regras determinísticas, sem IA generativa. Podem ser imprecisos ou incompletos e exigem validação humana. O navegador usa IndexedDB, salvo na sessão temporária. Acesso ao perfil ou à mesma origem pode expor informações. Use dados corporativos apenas com autorização e revisão de segurança.</p>${help}</section>`;
function render() {
  const filtersOpen = el<HTMLDetailsElement>("#filters")?.open ?? false;
  const { base } = state;
  el("#root").innerHTML =
    `<aside><div class="brand"><span class="logo"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path fill="white" d="M2 20l4-9h5l-4 9zm7 0L16 5h5l-7 15zm7 0 4-9h5l-4 9z"/></svg></span><strong>Quality Intelligence</strong></div>
<nav aria-label="Principal">${names
      .map((n, i) =>
        btn(
          "page" + i,
          '<span class="wide">' +
            n +
            '</span><span class="short">' +
            ["Início", "Análise", "Ações", "Dados", "Sobre"][i] +
            "</span>",
          ["grid", "chart", "cycle", "db", "info"][i],
          page === i ? "active" : "",
        )
          .replace(
            "<button",
            page === i ? '<button aria-current="page"' : "<button",
          )
          .replace("<button", '<button aria-label="' + n + '"'),
      )
      .join("")}</nav>
<div class="foot">${icon("shield")} Processamento local<br>Versão ${version}</div></aside>
<div class="workspace"><header><span class="crumb">Painel de qualidade　 /　 <b>${names[page]}</b></span>${btn("guide", "Guia rápido", "play")}</header>
<main>${temporary ? "<strong>Sessão temporária · alterações não serão gravadas</strong>" : ""}<div class="between heading"><h1 tabindex="-1">${names[page]}</h1>${btn("data", (base.demo ? "Fresamento" : esc(base.name)) + ' <span class="badge">' + (base.demo ? "Demonstração sintética" : "Base importada") + "</span>", "db", "dataset")}</div>
${page < 2 ? `<div class="between tools"><div class="switch">${["Executivo", "Especialista"].map((n, i) => `<button data-act="mode${i}" aria-pressed="${specialist === !!i}">${n}</button>`).join("")}</div>${btn("context", "Entenda os dados", "info", "text")}</div>` : ""}
${page < 2 ? report(validate(base.rows), f, page === 1, limit, specialist, view) : page === 4 ? about : page === 2 ? issues(state.issues) : center(temporary)}</main></div>`;
  if (page < 2) {
    el<HTMLDetailsElement>("#filters").open = filtersOpen;
    const block = document.createElement("section");
    block.className = "card intelligence";
    block.innerHTML = `<div class="between"><h2>Quality Insights</h2>${btn("generate", "Gerar resumo inteligente", "pulse", "primary")}</div><div id="result"></div><p class="disclaimer">As análises são processadas localmente no dispositivo, sem envio dos dados analisados a serviços externos de inteligência artificial. Os resultados destinam-se ao apoio à decisão e estão sujeitos à validação humana.</p>`;
    if (!page) el(".dashboard").prepend(block);
    else el(".kpis").after(block);
    if (generated) showInsights();
  }
  const badge = el(".dataset .badge");
  void origin(base).then((v) => (badge.textContent = v));
}
function showInsights() {
  generated = true;
  const rows = filter(validate(state.base.rows), f);
  const source =
    (state.base.demo ? "Demonstração sintética" : state.base.name) +
    " · " +
    (Object.values(f).filter(Boolean).join(" / ") || "Todos os registros");
  el("#result").innerHTML = insights(rows, limit, state.issues, source);
}
async function copy() {
  const input = el<HTMLTextAreaElement>("#copyText");
  try {
    await navigator.clipboard.writeText(input.value);
    notify("Resumo copiado.");
  } catch {
    if (input.isConnected) {
      el("#manual").hidden = false;
      input.focus();
      input.select();
    }
  }
}
function replace(next: State, erase = false) {
  f = {};
  limit = undefined;
  void save(next, erase ? "Dados locais apagados." : "Base atualizada.", erase);
}
async function session() {
  if (!confirm("Trocar de sessão? Alterações temporárias serão perdidas."))
    return;
  try {
    state = temporary ? ((await access()) ?? initial()) : initial();
    temporary = !temporary;
    generated = false;
    generated = false;
    f = {};
    generated = false;
    limit = undefined;
    render();
  } catch {
    notify("Armazenamento indisponível.");
  }
}
function go(i: number) {
  page = i;
  generated = false;
  render();
  el("h1").focus();
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("button")?.dataset.act;
  if (!a) return;
  if (a === "generate") {
    showInsights();
    el("#insights").focus();
  }
  if (a === "copy") void copy();
  if (a === "example") modal("Exemplo fictício", example);
  if (["why", "back", "next"].includes(a)) advance(a);
  if (a === "context")
    modal(
      "Entenda os dados",
      "<p>" + esc(el(".dataset").textContent) + "</p>" + context,
    );
  if (a.startsWith("mode")) {
    const open = el<HTMLDetailsElement>("#filters").open;
    const draft = el<HTMLInputElement>("#limit")?.value;
    specialist = a === "mode1";
    render();
    el<HTMLDetailsElement>("#filters").open = open;
    if (draft !== undefined) el<HTMLInputElement>("#limit").value = draft;
    el('[data-act="' + a + '"]').focus({ preventScroll: true });
  }
  if (a === "session") void session();
  if (page === 3) handle(a, state, replace);
  if (a === "new" || a.startsWith("edit"))
    modal(
      a === "new" ? "Nova ocorrência" : "Editar ocorrência",
      editor(state, a === "new" ? -1 : +a.slice(4)),
    );
  if (
    a.startsWith("delete") &&
    confirm("Excluir esta ocorrência e seu plano de ação?")
  )
    void save(
      { ...state, issues: state.issues.filter((_, i) => i !== +a.slice(6)) },
      "Ocorrência excluída.",
    );
  if (a.startsWith("page")) go(+a[4]);

  if (a === "analyze") go(1);
  if (a === "data") go(3);
  if (a === "reset") {
    generated = false;
    f = {};
    render();
  }
  if (a === "clear") {
    generated = false;
    limit = undefined;
    render();
  }
  if (a === "help") modal("Indicadores", help);
  if (a === "close") dialog().close();
  if (a === "guide")
    modal(
      "Guia rápido",
      `<h3>1. Acompanhe o desgaste</h3><p>O uso de uma ferramenta altera sua superfície de corte. Em Visão geral, escolha um experimento para acompanhar as leituras. Os exemplos iniciais são sintéticos, inspirados no problema estudado pela Milling Wear da UC Berkeley.</p><h3>2. Investigue diferenças</h3><p>Em Análise de processos, filtre condições semelhantes e experimente um limite pessoal. Uma leitura acima dele é um sinal para investigar.</p><h3>3. Organize ações</h3><p>Em Melhoria contínua, registre hipóteses e planeje ações. Na Central de dados, importe um CSV autorizado ou faça um backup local.</p>${btn("close", "Entendi", "", "primary")}`,
    );
});
document.addEventListener("change", (e) => {
  const target = e.target as HTMLSelectElement;
  if (target.id === "view") {
    view = target.value;
    render();
    el("#view").focus();
  }
  if (target.id === "csv" || target.id === "json")
    void load(e.target as HTMLInputElement, replace);
  if (target.id.startsWith("map")) invalidate();
  if (target.dataset.filter) {
    generated = false;
    f[+target.dataset.filter] = target.value;
    render();
    el<HTMLDetailsElement>("#filters").open = true;
    el("#" + target.id).focus();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  if (form.id === "issue") {
    if (form.dataset.step !== "3") return advance("next");
    const item = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, String(v).trim()]),
    );
    if (!item.problem) return alert("Descreva o problema.");
    const index = Number(form.dataset.index);
    const list = [...state.issues];
    if (index >= 0 && !confirm("Salvar as alterações desta ocorrência?"))
      return;
    list[index < 0 ? list.length : index] = item;
    void save({ ...state, issues: list }, "Ocorrência salva.");
  }
  if ((e.target as Element).id === "boundary") {
    const v = el<HTMLInputElement>("#limit").value.trim();
    if (v && isNaN(decimal(v)))
      return notify("Informe um limite numérico não negativo.");
    generated = false;
    limit = v ? decimal(v) : undefined;
    render();
  }
});
try {
  state = (await access()) ?? initial();
} catch {
  temporary = true;
  notify("Armazenamento indisponível. Sessão temporária.");
}
render();

for (const breakpoint of [600, 1120]) {
  matchMedia("(min-width: " + breakpoint + "px)").addEventListener(
    "change",
    () => {
      if (page < 2 && el(".plot")) {
        const panel = el(".plot").closest("section")!;
        const container = document.createElement("div");
        container.innerHTML = report(
          validate(state.base.rows),
          f,
          page === 1,
          limit,
          specialist,
          view,
        );
        const replacement = container.querySelector(".plot");
        if (replacement) panel.replaceWith(replacement.closest("section")!);
      }
    },
  );
}
matchMedia("(max-width:680px)").addEventListener("change", (e) => {
  const d = el<HTMLDetailsElement>("#filters");
  if (d && e.matches) d.open = false;
});
dialog().addEventListener("close", () => {
  if (!dialog().open) dialog().replaceChildren();
});
