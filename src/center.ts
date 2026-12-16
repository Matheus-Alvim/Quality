import { fields, validate } from "./math.js";
import { mapRows, parse, encode, restore } from "./csv.js";
import { btn, el, esc, notify, option } from "./ui.js";
import { type State } from "./store.js";
import { demo } from "./demo.js";
import { table } from "./report.js";
let source: string[][] = [],
  pending: string[][] = [],
  name = "";
export function center(temp: boolean) {
  source = [];
  pending = [];
  name = "";
  return `<section class="card"><h2>Privacidade · ${temp ? "Sessão temporária" : "Neste navegador"}</h2>
<p>Os dados ficam neste navegador. Armazenamento local não garante sigilo. Não use informações corporativas confidenciais nesta demonstração pública. Dados reais exigem revisão e autorização da organização. Faça backups em local protegido.</p>
<div class="inline">${btn("session", temp ? "Encerrar sessão temporária" : "Iniciar sessão temporária", "shield")}</div><p>Uma sessão temporária começa com a demonstração, sem gravar alterações. Recarregar recupera os dados persistidos.</p></section>
<section class="card"><h2>Importar medições</h2><p>CSV UTF-8 com cabeçalho, separado por vírgula ou ponto e vírgula. Até 2 MB, 5.000 linhas, 64 colunas e 256 caracteres por campo. Obrigatórios (*) · experimento, rodada inteira positiva, desgaste em mm e unidade mm. Use célula vazia para leitura ausente.</p>
<p>Vale a primeira linha de cada experimento e rodada, mesmo sem leitura. As repetições ficam visíveis e fora dos cálculos. A substituição conserva as ocorrências.</p>
<div class="inline"><label>Escolher CSV<input type="file" id="csv" accept=".csv"></label></div><div id="mapping"></div><div id="preview" role="status"></div></section>
<section class="card"><h2>Exportação e recuperação</h2><p>O CSV inclui todas as linhas mapeadas, sem filtros. O backup JSON inclui também as ocorrências. Restaurar um backup substitui ambos.</p>
<div class="inline">${btn("export", "Exportar CSV")}${btn("backup", "Baixar backup")}<label>Restaurar backup JSON<input type="file" id="json" accept=".json"></label></div><div class="inline">${btn("demo", "Restaurar demonstração")}${btn("erase", "Apagar dados locais", "", "danger")}</div></section>`;
}
function download(text: string, ext: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: ext === "csv" ? "text/csv" : "application/json" }),
  );
  a.download = "quality." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
type Replace = (s: State, erase?: boolean) => void;
export async function load(input: HTMLInputElement, replace: Replace) {
  const file = input.files?.[0];
  if (!file) return;
  const csv = input.id === "csv";
  if (csv) {
    source = [];
    pending = [];
    el("#mapping").innerHTML = "";
  }
  const target = el("#preview");
  target.textContent = "Lendo arquivo…";
  try {
    if (file.size > (csv ? 2000000 : 30000000))
      throw Error("Arquivo acima do limite.");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
    if (!input.isConnected || file !== input.files?.[0]) return;
    target.textContent = "";
    if (!csv) {
      const s = restore(text);
      if (confirm("Substituir base e ocorrências pelo backup?")) replace(s);
      input.value = "";
      return;
    }
    source = parse(text);
    name = file.name.slice(0, 256);
    el("#mapping").innerHTML =
      `<h3>Associar colunas</h3><div class="grid">${fields.map((field, i) => `<label>${["Experimento", "Rodada", "Desgaste", "Unidade", "Material", "Profundidade (mm)", "Avanço (mm/volta)"][i]}${i < 4 ? " *" : ""}<select id="map${i}"><option value="-1">Sem coluna</option>${source[0].map((h, j) => option(String(j), field === h.toLowerCase() ? String(j) : "", h)).join("")}</select></label>`).join("")}</div>${btn("check", "Validar dados", "", "primary")}`;
  } catch (e) {
    target.textContent =
      csv && e instanceof Error && !(e instanceof TypeError)
        ? e.message
        : "Arquivo inválido. Confira o formato e a codificação UTF-8.";
  }
}
export function invalidate() {
  pending = [];
  el("#preview").innerHTML = "";
}
export function handle(a: string, state: State, replace: Replace) {
  if (a === "check") {
    invalidate();
    try {
      pending = mapRows(
        source,
        fields.map((_, i) => Number(el<HTMLSelectElement>("#map" + i).value)),
      );
      const all = validate(pending);
      const counts = new Map<string, number>();
      for (const row of all)
        counts.set(row.status, (counts.get(row.status) || 0) + 1);
      el("#preview").innerHTML =
        `<h3>Prévia · ${esc(name)} · ${all.length} linhas</h3><p>${[...counts].map(([k, v]) => k + " · " + v).join("　")}</p>${table(all)}<div class="inline">${btn("replace", "Substituir base", "", "primary")}</div>`;
    } catch (e) {
      el("#preview").textContent = (e as Error).message;
    }
  }
  if (
    a === "replace" &&
    pending.length &&
    confirm("Substituir todas as medições pela prévia?")
  )
    replace({ ...state, base: { demo: false, name, rows: pending } });
  if (a === "export") download(encode(state.base.rows), "csv");
  if (a === "backup") {
    download(JSON.stringify(state), "json");
    notify("Backup solicitado. Guarde o arquivo com segurança.");
  }
  if (a === "demo" && confirm("Substituir medições pelos dados sintéticos?"))
    replace({ ...state, base: demo() });
  if (
    a === "erase" &&
    confirm("Apagar medições e ocorrências persistidas e temporárias?")
  )
    replace({ schema: 1, base: demo(), issues: [] }, true);
}
