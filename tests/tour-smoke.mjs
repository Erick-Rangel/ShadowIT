import { chromium } from "playwright";
import assert from "node:assert/strict";
import Papa from "papaparse";
import { example, sizes } from "../shared/examples.mjs";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => console.error(e.message));
  await p.goto((process.argv[2] || "http://127.0.0.1:4173") + "/?tour=1");
  const el = (s) => p.locator(s);
  const next = () => el(".tourBottom .dark").click();
  async function capture(name) {
    if (process.env.CAPTURAS)
      await el(".tour").screenshot({
        path: "docs/capturas/" + name + ".jpg",
        quality: 92,
        animations: "disabled",
      });
  }
  await el(".tour[open]").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await capture("mapa");
  await next();
  assert.equal(await el(".tour .spot strong").textContent(), "$219");
  for (const i of [0, 1]) await el(".tourTop button").nth(i).click();
  assert.match(await el(".tourBody").innerText(), /seats to review/i);
  await p.waitForFunction(
    () =>
      !document.querySelector(".tour .fixInfo").innerText.includes("Checking"),
  );
  const rate = Number(await el(".fx input").inputValue());
  assert.equal(
    await el(".tour .spot strong").textContent(),
    "$" +
      Number((219 * rate).toFixed(2)).toLocaleString("en-US", {
        minimumFractionDigits: Number.isInteger(Number((219 * rate).toFixed(2)))
          ? 0
          : 2,
      }),
  );
  for (const i of [0, 1]) await el(".tourTop button").nth(i).click();
  await next();
  await el(".recoveryButtons button").last().click();
  assert.match(await el(".recoveryStats").innerText(), /30/);
  await el(".recoveryButtons .dark").click();
  assert.match(await el(".recoveryStats").innerText(), /14/);
  await capture("plan");
  await next();
  for (const [i, n] of sizes.entries()) {
    await el(".caseButtons").first().locator("button").nth(i).click();
    assert.equal(
      await el(".caseStats strong").last().innerText(),
      "$" + example(n).value,
    );
  }
  await next();
  for (const n of sizes) {
    const x = example(n);
    await el(".actions button").first().click();
    for (const [i, file] of x.files.entries())
      await el("input[type=file]")
        .nth(i)
        .setInputFiles({
          name: i + ".csv",
          mimeType: "text/csv",
          buffer: Buffer.from(Papa.unparse(file)),
        });
    await el(".group .dark").click();
    await el(".mapgrid").waitFor();
    await el("nav button").nth(3).click();
    assert.equal(await el(".spot strong").textContent(), "$" + x.value);
    await el("nav button").nth(1).click();
    assert.ok(
      (await el(".business").innerText()).includes(
        x.monthly.toLocaleString("en-US"),
      ),
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await el(".tourStart").click();
  for (let i = 0; i < 4; i++) {
    assert.ok(
      await el(".tourBody").evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      "móvil " + i,
    );
    if (i < 3) await next();
  }
  await p.keyboard.press("Escape");
  assert.match(await el(".business").innerText(), /5,600/);
  console.log("Recorrido, moneda, idioma e importaciones verificados");
} finally {
  await browser.close();
}
