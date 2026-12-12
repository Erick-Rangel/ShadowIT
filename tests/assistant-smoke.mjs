import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(9000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4193");
  const open = () => p.locator("nav button").nth(5).click();
  await open();
  await p.getByText("¿Cuánto puedo ahorrar?").click();
  assert.match(await p.locator(".answer strong").innerText(), /291.75/);
  await p.locator(".suggest button").nth(2).click();
  await p.getByText("Usar como alternativa B").click();
  assert.equal(await p.locator("#budget").inputValue(), "100");
  await open();
  await p.locator(".workplan article").first().getByText("Aprobar").click();
  await p.getByText("Registrar ahorro").click();
  await p.locator("[name=actual]").fill("25");
  await p.getByText("Confirmar", { exact: true }).click();
  await p.locator("select").first().selectOption("MXN");
  await p.locator(".fx input").fill("20");
  await p.locator("select").last().selectOption("en");
  assert.equal(
    await p.locator(".taskTotals strong").last().innerText(),
    "$500",
  );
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
  await open();
  assert.equal(await p.locator(".taskTotals strong").last().innerText(), "$25");
  await p.locator(".library").click();
  await p.locator(".saved button").last().click();
  await p.getByText("Confirm deletion").click();
  await p.getByText("Comparison deleted.").waitFor();
  console.log("OK");
} finally {
  await browser.close();
}
