import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  p.on("pageerror", console.error);
  p.setDefaultTimeout(8000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4173");
  await p
    .locator("footer span")
    .filter({ hasText: /verificado/ })
    .waitFor();
  await p.screenshot({ path: "screen.png" });
  assert.match(await p.locator(".num").innerText(), /11/);
  await p.locator(".hint button").click();
  assert.match(await p.locator(".num").innerText(), /12/);
  await p.locator("select").last().selectOption("en");
  await p.getByText("Capacity simulator").waitFor();
  await p.locator(".toggle input").check();
  await p.locator(".actions button").first().click();
  await p.getByText("Consolidated", { exact: true }).click();
  const download = p.waitForEvent("download");
  await p.locator("dialog[open] .btn").first().click();
  await p
    .locator("input[type=file]")
    .setInputFiles(await (await download).path());
  await p.getByText("License inventory").waitFor();
  await p.locator("nav button").first().click();
  await p.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p
    .locator("footer span")
    .filter({ hasText: /verified by/ })
    .waitFor();
  console.log("OK");
} finally {
  await browser.close();
}

