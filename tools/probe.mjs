// Sonda isolada. Execute com o diretório dist do pacote ONNX Runtime Web.
import { chromium, firefox, webkit } from "playwright";
import { readFileSync } from "node:fs";
import { join, basename } from "node:path";
const csp = readFileSync("public/index.html", "utf8").match(
  /<meta http-equiv="Content-Security-Policy"[^>]+>/,
)[0];
const root = process.argv[2];
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  for (const backend of ["wasm", "webgpu"]) {
    const page = await browser.newPage();
    await page.route("**/*", async (r) => {
      const url = new URL(r.request().url());
      if (
        url.origin !== "http://127.0.0.1" ||
        !["document", "script"].includes(r.request().resourceType())
      )
        return r.abort();
      if (url.pathname === "/")
        return r.fulfill({
          contentType: "text/html",
          body: `<!doctype html>${csp}<input type="file"><script src="ort.${backend}.min.js"></script><script src="probe.js"></script>`,
        });
      if (url.pathname !== "/probe.js")
        return r.fulfill({
          contentType: "text/javascript",
          path: join(root, basename(url.pathname)),
        });
      return r.fulfill({
        contentType: "text/javascript",
        body: `document.querySelector('input').onchange=async e=>{
 const start=performance.now()
 const result={gpu:!!navigator.gpu}
 try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0]));result.compile=true}catch(err){result.compile=err.name}
 try{
 ort.env.wasm.numThreads=1
 ort.env.wasm.wasmBinary=await e.target.files[0].arrayBuffer()
 await ort.InferenceSession.create(new Uint8Array(0),{executionProviders:['${backend}']})
 }catch(err){result.runtime=String(err).slice(0,320)}
 result.ms=Math.round(performance.now()-start)
 document.title=JSON.stringify(result)
 }`,
      });
    });
    await page.goto("http://127.0.0.1/");
    await page
      .locator("input")
      .setInputFiles(
        join(
          root,
          "ort-wasm-simd-threaded" +
            (backend === "webgpu" ? ".jsep" : "") +
            ".wasm",
        ),
      );
    await page.waitForFunction(() => document.title.startsWith("{"));
    console.log(engine.name(), backend, await page.title());
    await page.close();
  }
  await browser.close();
}
