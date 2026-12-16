export const el = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
export const esc = (x: unknown) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const num = (x: number | null) =>
  x === null
    ? "—"
    : x !== 0 && (x < 0.0001 || x >= 1000000)
      ? x.toExponential(2).replace(".", ",")
      : x.toLocaleString("pt-BR", { maximumFractionDigits: 4 });
const icons: Record<string, string> = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  chart: "M3 3v18h18 M7 15l5-6 4 3 5-7",
  cycle: "M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6 M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6",
  db: "M3 6a9 3 0 1 0 18 0a9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6 M3 12a9 3 0 0 0 18 0",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5m0-9v.5",
  play: "M6 4l13 8-13 8z",
  shield: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5",
  layers: "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  warn: "M10 4q2-3 4 0l8 15q1 2-2 2H4q-3 0-2-2z M12 9v4m0 3v.4",
  ruler: "M2 16L16 2l6 6-14 14z M7 11l3 3m1-7 3 3m1-7 3 3",
  filter: "M3 5h18l-7 8v6l-4 2v-8z",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19L19 5",
};
export const icon = (key: string) =>
  `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
export const btn = (key: string, label: string, i = "", cls = "") =>
  `<button type="button" data-act="${key}" class="${cls}">${i ? icon(i) : ""}${label}</button>`;
export const dialog = () => el<HTMLDialogElement>("dialog");
export function modal(title: string, body: string) {
  dialog().innerHTML = `<div class="between"><h2 id="title">${title}</h2>${btn("close", "Fechar", "close", "text")}</div>${body}`;
  dialog().showModal();
}
let timer = 0;
export function notify(text: string) {
  el("#notice").textContent = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el("#notice").textContent = ""), 5000);
}
export const option = (v: string, selected: string, label = v) =>
  `<option value="${esc(v)}" ${selected === v ? "selected" : ""}>${esc(label)}</option>`;
export const unique = (a: string[]) => [...new Set(a.filter(Boolean))];
