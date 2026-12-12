import { chromium } from "playwright";
import assert from "node:assert/strict";
import Papa from "papaparse";
import { samples } from "../shared/join.mjs";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 920 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", console.error);
  await p.goto(process.argv[2] || "http://127.0.0.1:4173");
  await p.locator("nav button").nth(2).click();
  await p.getByText("Origen de las asignaciones", { exact: false }).waitFor();
  await p.screenshot({ path: "map.png" });
  await p.locator(".sources button").first().click();
  assert.equal(await p.locator(".evidence tbody tr").count(), 38);
  await p.locator(".flow button").first().click();
  await p.locator(".paused").waitFor();
  await p.locator("select").first().selectOption("MXN");
  await p.locator(".fx input").fill("20");
  await p.locator(".actions button").first().click();
  let s = samples(false);
  s[1][2][1] = 61;
  for (const [i, r] of s.entries())
    await p
      .locator("input[type=file]")
      .nth(i)
      .setInputFiles({
        name: i + ".csv",
        mimeType: "text/csv",
        buffer: Buffer.from(Papa.unparse(r)),
      });
  await p.locator(".group .dark").click();
  await p.locator("nav button").first().click();
  assert.match(await p.locator(".num").innerText(), /12/);
  await p.locator("select").last().selectOption("en");
  await p.locator("nav button").nth(1).click();
  assert.match(await p.locator("tbody tr").first().innerText(), /\$400/);
  await p.locator("nav button").nth(2).click();
  await p.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.screenshot({ path: "mobile.png" });
  await p
    .locator("footer span")
    .filter({ hasText: /verified by/ })
    .waitFor();
  console.log("OK");
} finally {
  await browser.close();
}
