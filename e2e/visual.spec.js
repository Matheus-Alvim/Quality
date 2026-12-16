import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
for (const width of [390, 1440])
  test("visual " + width, async ({ page, browserName }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const urls = [];
    page.on("request", (r) => urls.push(r.url()));
    await page.goto("/");
    await expect(page.locator("#valid")).toHaveText("46");
    const perf = await page.evaluate(() => {
      const entries = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ];
      return {
        ms: Math.round(performance.now()),
        body: entries.reduce((a, b) => a + b.encodedBodySize, 0),
        wire: entries.reduce((a, b) => a + b.transferSize, 0),
      };
    });
    console.log(browserName, width, JSON.stringify(perf));
    expect(perf.body).toBeLessThan(20000000);
    expect(urls.every((url) => url.startsWith("http://127.0.0.1:4173/"))).toBe(
      true,
    );
    const buttons = await page
      .locator(".kpi")
      .evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect().top));
    expect(new Set(buttons).size).toBe(width === 390 ? 2 : 1);
    if (width === 1440)
      expect(
        await page
          .locator(".plot")
          .evaluate((n) => n.getBoundingClientRect().bottom),
      ).toBeLessThan(900);
    const snap = await page.screenshot({ animations: "disabled" });
    if (browserName === "chromium") {
      if (process.env.CAPTURE === "1")
        await page.screenshot({ path: "docs/" + width + ".png" });
      const reference = readFileSync("docs/" + width + ".png");
      const change = await page.evaluate(
        async ([a, b]) => {
          const pixels = async (data) => {
            const bmp = await createImageBitmap(
              new Blob([new Uint8Array(data)], { type: "image/png" }),
            );
            const c = document.createElement("canvas");
            c.width = 40;
            c.height = 64;
            const ctx = c.getContext("2d");
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(bmp, 0, 0, 40, 64);
            return ctx.getImageData(0, 0, 40, 64).data;
          };
          const p = await pixels(a),
            q = await pixels(b);
          return (
            p.reduce((sum, v, i) => sum + Math.abs(v - q[i]), 0) / (40 * 64 * 3)
          );
        },
        [[...snap], [...reference]],
      );
      console.log("Diferença RGB", change);
      expect(change).toBeLessThan(5);
    }
    await page.getByRole("button", { name: "Especialista" }).click();
    await page.getByRole("button", { name: "Executivo" }).click();
    expect(
      (await page.screenshot({ animations: "disabled" })).equals(snap),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
