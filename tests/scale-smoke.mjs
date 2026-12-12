import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(13000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4191");
  const nav = (i) => p.locator("nav button").nth(i).click();
  const names = Array.from(
    { length: 17 },
    (_, i) => "Perfil " + (i + 1) + " | Role " + (i + 1),
  );
  const header = [
    "Aplicación",
    "Contratadas",
    "Asignadas",
    "Por revisar",
    "Precio mensual (USD)",
    "Desarrollo",
    "Diseño",
    "Gestión",
    ...names,
  ];
  const rows = Array.from({ length: 20 }, (_, i) => [
    "App " + i,
    2,
    0,
    0,
    10,
    ...Array.from({ length: 20 }, (_, k) => Number(k === i)),
  ]);
  await p.getByText("Importar CSV").click();
  await p.getByText("Consolidado", { exact: true }).click();
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "perfiles.csv",
      mimeType: "text/csv",
      buffer: Buffer.from([header, ...rows].join("\n")),
    });
  await p.locator(".profiles").waitFor();
  assert.equal(await p.locator(".roleList article").count(), 20);
  assert.ok(await p.getByText("Agregar perfil").isDisabled());
  await nav(0);
  await p.getByLabel("+ Perfil 17", { exact: true }).click();
  await p
    .locator("footer span")
    .filter({ hasText: /verificado/ })
    .waitFor();
  assert.match(await p.locator(".num").innerText(), /40/);
  await p.locator("select").first().selectOption("MXN");
  await p.locator("select").last().selectOption("en");
  assert.equal(await p.locator("select").first().inputValue(), "MXN");
  await nav(2);
  assert.equal(await p.locator(".targets>div").count(), 20);
  await nav(4);
  await p.getByLabel("+ Role 17", { exact: true }).click();
  const download = p.waitForEvent("download");
  await p.locator(".pdf").click();
  await (await download).saveAs("dist/scale.pdf");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  const name = "QA " + Date.now();
  await p.locator(".library").click();
  await p.locator("#scenarioName").fill(name);
  await p.locator(".libraryBox form button").click();
  await p.getByText(name).waitFor();
  await p.reload();
  await p.locator(".library").click();
  await p.locator(".saved button").first().click();
  await p.locator(".results").waitFor();
  assert.match(await p.locator(".step").last().innerText(), /Role 17\s*2/);
  await p.locator(".library").click();
  await p.locator(".saved button").last().click();
  await p.getByText("Confirm deletion").click();
  await p.getByText("Comparison deleted.").waitFor();
  console.log("OK");
} finally {
  await browser.close();
}
