import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  page.on("console", (m) => {
    if (m.type() === "error") throw Error(m.text());
  });
  await page.goto("/");
});
const fit = async (page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
const dimensions = new Map([
  [1440, 900],
  [768, 1024],
  [390, 844],
  [360, 800],
]);
for (const [width, height] of dimensions)
  test.describe("tela " + width, () => {
    test.use({ viewport: { width, height } });
    test("abertura " + width, async ({ page }) => {
      expect(page.viewportSize()).toEqual({ width, height });
      await expect(
        page.getByText("Quality Intelligence", { exact: true }).first(),
      ).toBeVisible();
      await expect(page.locator("body")).toHaveAttribute(
        "data-version",
        "1.1.0",
      );
      for (const name of ["Análise de processos", "Visão geral"]) {
        await click(page, name);
        await expect(page.locator("svg[role=img]").first()).toBeVisible();
        await fit(page);
      }
      for (const n of ["Melhoria contínua", "Central de dados", "Sobre"]) {
        await click(page, n);
        await fit(page);
      }
      await fit(page);
    });
  });
const click = (page, name) =>
  page.getByRole("button", { name, exact: true }).first().click();
test("análise e filtros", async ({ page }) => {
  await expect(page.locator("#valid")).toHaveText("46");
  await page.locator("#filters summary").click();
  await page.locator("#f0").selectOption({ label: "E-01" });
  await expect(page.locator("#valid")).toHaveText("12");
  await page.locator("#f4").selectOption({ label: "Alumínio" });
  await expect(page.getByText("Sem medições válidas").first()).toBeVisible();
  await click(page, "Limpar filtros");
  await click(page, "Análise de processos");
  await page.locator("#limit").fill("0,01");
  await click(page, "Aplicar");
  await expect(page.locator("#above")).toContainText("46");
  await click(page, "Especialista");
  await expect(page.locator("tbody tr")).toHaveCount(48);
  await expect(page.locator("#hist")).toBeVisible();
  await click(page, "Sobre");
  await expect(page.getByText(/Não possui vínculo/)).toBeVisible();
});
test("investigação, confirmação, persistência e exclusão", async ({ page }) => {
  await click(page, "Melhoria contínua");
  await page.setViewportSize({ width: 320, height: 700 });
  await click(page, "Nova ocorrência");
  await expect(page.locator('[name="why1"]')).toBeHidden();
  await page.locator('#issue [name="problem"]').fill("Variação");
  await page.locator('[name="link"]').selectOption({ index: 1 });
  await click(page, "Continuar");
  await page.locator('[name="why1"]').fill("Hipótese inicial");
  await click(page, "Adicionar porquê");
  await expect(page.locator('[name="why2"]')).toBeVisible();
  await click(page, "Continuar");
  await page.locator('[name="who"]').fill("Equipe A");
  await click(page, "Continuar");
  await expect(page.locator("#review")).toContainText("Equipe A");
  await click(page, "Salvar ocorrência");
  await expect(page.locator("dialog #review")).toHaveCount(0);
  await expect(page.getByText("Variação")).toBeVisible();
  await page.reload();
  await click(page, "Melhoria contínua");
  await click(page, "Editar");
  await expect(page.locator('[name="why1"]')).toHaveValue("Hipótese inicial");
  await expect(page.locator('[name="link"]')).not.toHaveValue("");
  await page.locator('[name="problem"]').fill("Oscilação");
  await click(page, "Continuar");
  await click(page, "Continuar");
  await expect(page.locator('[name="who"]')).toHaveValue("Equipe A");
  await page.locator('[name="who"]').fill("Equipe B");
  await click(page, "Continuar");
  await expect(page.locator("#review")).toContainText("Equipe B");
  page.once("dialog", (d) => d.dismiss());
  await click(page, "Salvar ocorrência");
  await expect(page.locator("#issue")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await click(page, "Salvar ocorrência");
  await expect(page.getByText("Oscilação")).toBeVisible();
  page.once("dialog", (d) => d.dismiss());
  await click(page, "Excluir");
  await expect(page.getByText("Oscilação")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await click(page, "Excluir");
  await expect(page.getByText("Nenhuma ocorrência registrada.")).toBeVisible();
});
const csv = (page, content) =>
  page.locator("#csv").setInputFiles({
    name: "segunda.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(content),
  });
const sample = "grupo;seq;valor;u\nA;1;0,1;mm\nA;2;;mm\nA;1;0,3;mm\nB;3;0,4;cm";
test("central local, segunda base, duplicidade, exportação e restauração", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const traffic = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("blob:")) traffic.push(r.url());
  });
  page.on("websocket", (w) => traffic.push(w.url()));
  await click(page, "Central de dados");
  await csv(page, "x,y\n1");
  await expect(page.locator("#preview")).toContainText("colunas");
  await csv(page, sample);
  for (let i = 0; i < 4; i++)
    await page.locator("#map" + i).selectOption(String(i));
  await click(page, "Validar dados");
  await expect(page.locator("#preview")).toContainText("Duplicado");
  await expect(page.locator("#preview")).toContainText("Unidade incompatível");
  page.once("dialog", (d) => d.dismiss());
  await click(page, "Substituir base");
  await expect(page.locator(".dataset")).toContainText("Demonstração");
  page.once("dialog", (d) => d.accept());
  await click(page, "Substituir base");
  await expect(page.locator(".dataset")).toContainText("segunda.csv");
  await click(page, "Visão geral");
  await expect(page.locator("#valid")).toHaveText("1");
  await click(page, "Central de dados");
  async function download(label) {
    const event = page.waitForEvent("download");
    await click(page, label);
    const file = await event;
    expect(await file.failure()).toBeNull();
    return file;
  }
  expect((await download("Exportar CSV")).suggestedFilename()).toContain(
    ".csv",
  );
  const backup = await download("Baixar backup");
  expect(traffic).toEqual([]);
  page.once("dialog", (d) => d.accept());
  await click(page, "Restaurar demonstração");
  await expect(page.locator(".dataset")).toContainText("Demonstração");
  page.once("dialog", (d) => d.accept());
  await page.locator("#json").setInputFiles(await backup.path());
  await expect(page.locator(".dataset")).toContainText("segunda.csv");
  await page.reload();
  await expect(page.locator("#valid")).toHaveText("1");
  await click(page, "Central de dados");
  page.once("dialog", (d) => d.accept());
  await click(page, "Apagar dados locais");
  await page.waitForSelector("text=Dados locais apagados.");
  await page.reload();
  await expect(page.locator("#valid")).toHaveText("46");
});
test("sessão temporária isolada", async ({ page }) => {
  await click(page, "Central de dados");
  page.once("dialog", (d) => d.accept());
  await click(page, "Iniciar sessão temporária");
  await csv(page, "experimento,rodada,desgaste,unidade\n<x>,1,,mm");
  await click(page, "Validar dados");
  page.once("dialog", (d) => d.accept());
  await click(page, "Substituir base");
  await expect(page.locator(".dataset")).toContainText("segunda.csv");
  await click(page, "Visão geral");
  await expect(page.locator("#valid")).toHaveText("0");
  await page.reload();
  await expect(page.locator("#valid")).toHaveText("46");
});
import AxeBuilder from "@axe-core/playwright";
test("guia por teclado e acessibilidade dos módulos", async ({ page }) => {
  await page.getByRole("button", { name: "Guia rápido" }).press("Enter");
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).not.toBeVisible();
  for (const n of [
    "Visão geral",
    "Análise de processos",
    "Melhoria contínua",
    "Central de dados",
    "Sobre",
  ]) {
    await click(page, n);
    const result = await new AxeBuilder({ page }).analyze();
    expect
      .soft(result.violations.map((v) => [v.id, v.nodes[0].target]))
      .toEqual([]);
  }
});
import { pathToFileURL } from "node:url";
test("versão portátil abre sem servidor", async ({ page }) => {
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  const file = pathToFileURL("portable/Quality-Intelligence.html").href;
  await page.goto(file);
  await expect(page).toHaveURL(file);
  await expect(page.locator("#valid")).toHaveText("46");
  await click(page, "Central de dados");
  await expect(page.locator("#csv")).toBeVisible();
  expect(requests.filter((url) => url !== file)).toEqual([]);
  expect(await page.locator("script[src],link[rel=stylesheet]").count()).toBe(
    0,
  );
});
test("rótulo compacto, redimensionamento e séries distinguíveis", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator("#f0 option").first()).toHaveText("Todos");
  await expect(page.locator(".plot")).toHaveAttribute("viewBox", "0 0 310 249");
  await expect(
    page.locator('.plot path[data-series="1"]').first(),
  ).toHaveAttribute("stroke-dasharray", "9 4");
});
test("primeira interação com o painel em tela cheia", async ({ page }) => {
  await expect(page.locator("body")).toHaveAttribute("data-version", "1.1.0");
  await click(page, "Análise de processos");
  await expect(page.locator("h1")).toHaveText("Análise de processos");
  await expect(page.locator("#limit")).toBeEditable();
});
for (const width of [320, 360, 390, 412])
  test("celular " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator("nav")).toHaveCSS("position", "fixed");
    await expect(page.locator("#f0")).toBeHidden();
    await page.locator("#filters summary").click();
    await page.locator("#f0").selectOption("E-01");
    await expect(page.locator("#valid")).toHaveText("12");
    await expect(page.locator("#f0")).toBeVisible();
    for (const n of [
      "Visão geral",
      "Análise de processos",
      "Central de dados",
      "Melhoria contínua",
      "Sobre",
    ]) {
      await click(page, n);
      await fit(page);
      expect(
        await page
          .locator("nav button")
          .evaluateAll((items) =>
            items.every(
              (b) => b.clientHeight >= 44 && b.scrollWidth <= b.clientWidth,
            ),
          ),
      ).toBeTruthy();
    }
  });
test("modos, origem e gráficos compatíveis", async ({ page }) => {
  await expect(page.locator(".dataset")).toContainText(
    "Demonstração sintética",
  );
  await click(page, "Entenda os dados");
  await expect(page.locator("dialog")).toContainText("Usinagem");
  await click(page, "Fechar");
  await expect(page.getByRole("button", { name: "Executivo" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator("#filters summary").click();
  await page.locator("#f0").selectOption("E-01");
  const before = await page.locator(".kpis strong").allTextContents();
  await click(page, "Especialista");
  expect(await page.locator(".kpis strong").allTextContents()).toEqual(before);
  await expect(page.locator("#f0")).toHaveValue("E-01");
  await click(page, "Análise de processos");
  await expect(page.locator("tbody tr")).toHaveCount(12);
  await expect(page.locator("#f0")).toBeVisible();
  await expect(page.locator('#view option[value="scatter"]')).toBeDisabled();
  await click(page, "Limpar filtros");
  for (const v of ["bar", "pareto", "scatter", "ring", "hist", "line"]) {
    await page.locator("#view").selectOption(v);
    await expect(page.locator("#visual")).toBeVisible();
    if (v === "pareto")
      await expect(page.locator("#visual")).toContainText("100%");
    if (v === "scatter")
      await expect(page.locator("#visual circle")).toHaveCount(46);
  }
  await click(page, "Executivo");
  await expect(page.locator("#view")).toHaveValue("line");
});
test("exemplo isolado e backup anterior", async ({ page }) => {
  await click(page, "Melhoria contínua");
  await click(page, "Ver exemplo fictício");
  await expect(page.locator("dialog")).toContainText("Fictício");
  await expect(page.locator("dialog")).toContainText("5W2H");
  await click(page, "Fechar");
  await expect(page.getByText("Nenhuma ocorrência registrada.")).toBeVisible();
  const old = {
    schema: 1,
    base: {
      demo: false,
      name: "anterior.csv",
      rows: [["A", "1", "0.15", "mm", "", "", ""]],
    },
    issues: [
      {
        problem: "Antiga",
        link: "A",
        status: "Aberta",
        why1: "Leitura",
        why2: "",
        why3: "",
        why4: "",
        why5: "",
        hypothesis: "",
        proof: "",
        what: "Rever",
        reason: "",
        where: "",
        who: "Supervisor",
        when: "",
        how: "",
        cost: "",
      },
    ],
  };
  await click(page, "Central de dados");
  page.once("dialog", (d) => d.accept());
  await page.locator("#json").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(old)),
  });
  await expect(page.locator(".dataset")).toContainText("anterior.csv");
  await click(page, "Melhoria contínua");
  await expect(page.getByText("Antiga")).toBeVisible();
  await expect(page.locator("article")).toHaveCount(1);
  await click(page, "Editar");
  await expect(page.locator("[name=who]")).toHaveValue("Supervisor");
});
test("resumo local, evidências e invalidação", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const traffic = [];
  page.on("request", (r) => traffic.push(r.url()));
  page.on("websocket", (r) => traffic.push(r.url()));
  await click(page, "Gerar resumo inteligente");
  await expect(page.locator("#insights")).toContainText("46 de 48");
  await page.locator("#insights summary").click();
  await expect(page.locator("#evidence")).toContainText("E-01");
  await click(page, "Copiar resumo");
  await expect(page.locator("#copyText")).toHaveValue(/46 de 48/);
  await page.locator("#filters summary").click();
  await page.locator("#f0").selectOption("E-01");
  await expect(page.locator("#insights")).toHaveCount(0);
  await click(page, "Gerar resumo inteligente");
  await expect(page.locator("#insights")).toContainText("12 de 12");
  await click(page, "Análise de processos");
  await click(page, "Gerar resumo inteligente");
  await page.locator("#limit").fill("0,25");
  await click(page, "Aplicar");
  await expect(page.locator("#insights")).toHaveCount(0);
  expect(traffic).toEqual([]);
});
