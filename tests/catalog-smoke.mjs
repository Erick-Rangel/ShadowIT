import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1340, height: 950 } });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  p.on("dialog", async (d) => {
    console.log(d.message());
    await d.dismiss();
  });
  await p.goto(process.argv[2] || "http://127.0.0.1:4173");
  const nav = (i) => p.locator("nav button").nth(i).click();
  const pdf = async (unit) => {
    const download = p.waitForEvent("download");
    await p.locator(".pdf").click();
    const file = await download;
    assert.equal(file.suggestedFilename(), "ShadowIT-" + unit + ".pdf");
    assert.match(
      (await readFile(await file.path())).subarray(0, 5).toString(),
      /%PDF-/,
    );
    await file.saveAs("dist/" + file.suggestedFilename());
  };
  await p.locator(".plot").click({ position: { x: 160, y: 45 } });
  assert.ok(+(await p.locator("#budget").inputValue()) > 0);
  await p.locator(".capacity").screenshot({ path: "capacity.png" });
  await p.locator(".controls button").first().click();
  await nav(1);
  await p.locator(".catalog .line .btn").first().click();
  const f = p.locator(".editor");
  await f.locator("input[name=app]").fill("Zendesk");
  for (const [i, x] of [10, 9, 2, 25.5].entries())
    await f.locator("input[name=v" + i + "]").fill(String(x));
  await f.locator("[name=r2]").check();
  await f.locator("button[type=submit]").click();
  await p.locator("tbody tr").filter({ hasText: "Zendesk" }).waitFor();
  assert.match(await p.locator(".business").innerText(), /4,440/);
  await p.getByText("+ Zendesk · Elegir plan").click();
  await p.locator(".priceChoice").filter({ hasText: "$19" }).click();
  await p.screenshot({ path: "catalog.png" });

  await p.getByText("Agregar perfil").click();
  const role = p.locator(".roleEditor");
  await role.locator("[name=es]").fill("Soporte técnico");
  await role.locator("[name=en]").fill("Technical support");
  for (const app of ["Slack", "Zendesk"]) await role.getByLabel(app).check();
  await role.getByText("Guardar perfil").click();
  await nav(4);
  await p.getByLabel("+ Soporte técnico", { exact: true }).click();
  await p.locator("select").first().selectOption("MXN");
  await p.locator(".fx input").fill("20");
  await pdf("MXN");
  await p.locator("select").first().selectOption("USD");
  await nav(2);
  await p.locator(".sources button").last().click();
  assert.match(await p.locator(".inspect").innerText(), /Zendesk/);
  await nav(3);
  assert.match(await p.locator(".spot strong").innerText(), /270/);
  await p.locator("select").last().selectOption("en");
  await pdf("USD");
  await p.locator(".library").click();
  await p.locator("#scenarioName").fill("Zendesk QA");
  await p.locator(".libraryBox form button").click();
  await p.getByText("Zendesk QA").waitFor();
  await p.reload();
  await p.locator(".library").click();
  await p.locator(".saved button").first().click();
  await p.locator(".results").waitFor();
  assert.match(
    await p.locator(".step").last().innerText(),
    /Technical support\s*1/,
  );
  await nav(1);
  assert.match(await p.locator("tbody").innerText(), /Zendesk/);
  assert.equal(
    await p.locator(".priceMetrics strong").first().innerText(),
    "$140",
  );
  await p.locator(".library").click();
  await p.locator(".saved button").last().click();
  await p.getByText("Confirm deletion").click();
  await p.getByText("Comparison deleted.").waitFor();
  await p.keyboard.press("Escape");
  await p.setViewportSize({ width: 390, height: 844 });
  await nav(0);
  await p.locator(".capacity").screenshot({ path: "capacity-mobile.png" });
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}
