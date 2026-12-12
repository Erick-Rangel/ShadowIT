import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(9000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4173");
  const nav = (i) => p.locator("nav button").nth(i).click();
  await nav(1);
  for (const [es, en, app] of [
    ["Ventas", "Sales", "Slack"],
    ["Soporte", "Support", "Jira"],
  ]) {
    await p.getByText("Agregar perfil").click();
    const f = p.locator(".roleEditor");
    await f.locator("[name=es]").fill(es);
    await f.locator("[name=en]").fill(en);
    await f.getByLabel(app).check();
    await f.getByText("Guardar perfil").click();
  }
  const download = p.waitForEvent("download");
  await p.getByText("Exportar CSV").click();
  const file = await (await download).path();
  await nav(0);
  await p.getByLabel("+ Soporte", { exact: true }).click();
  await nav(1);
  await p.getByLabel("Editar perfil Ventas").click();
  p.once("dialog", (d) => d.accept());
  await p.getByText("Eliminar perfil").click();
  assert.match(await p.locator(".roleList article").last().innerText(), /Jira/);
  await nav(0);
  assert.match(await p.locator(".step").last().innerText(), /Soporte\s*1/);
  await p.getByText("Importar CSV").click();
  await p.getByText("Consolidado", { exact: true }).click();
  await p.locator("input[type=file]").setInputFiles(file);
  await p.locator(".profiles").waitFor();
  await p.locator("select").last().selectOption("en");
  assert.match(
    await p.locator(".roleList").innerText(),
    /Sales\s*Slack\s*Support\s*Jira/,
  );
  await nav(0);
  await p
    .locator("footer span")
    .filter({ hasText: /verified by/ })
    .waitFor();
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  console.log("OK");
} finally {
  await browser.close();
}
