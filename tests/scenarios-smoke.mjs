import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
const url = process.argv[2] || "http://127.0.0.1:4173";
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 840 } });
  p.setDefaultTimeout(14000);
  const name = "QA " + Date.now();
  const lib = p.locator(".libraryBox");
  const open = () => p.locator(".library").click();
  await p.goto(url);
  await p.locator("nav button").nth(4).click();
  await p.locator("select").first().selectOption("MXN");
  await p.locator(".fx input").fill("20");
  await p.locator("#budget").focus();
  await p.keyboard.press("PageUp");
  await open();
  await lib.locator("input").fill(name);
  await lib.locator("form button").click();
  await lib.getByText(name).waitFor();
  if (url.includes("amazonaws.com"))
    assert.doesNotMatch(await lib.innerText(), /Modo local/);
  await p.reload();
  await p.locator("select").first().selectOption("USD");
  await p.locator("select").last().selectOption("en");
  await open();
  await lib.getByText("Open", { exact: true }).click();
  await p.getByText("Edit alternative B").waitFor();
  assert.equal(await p.locator("#budget").inputValue(), "100");
  assert.equal(await p.locator("select").first().inputValue(), "USD");
  await p.locator("select").first().selectOption("MXN");
  assert.equal(await p.locator(".fx input").inputValue(), "20");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await open();
  await lib.getByLabel("Delete " + name).click();
  await lib.getByText("Confirm deletion").click();
  await lib.getByText("Comparison deleted.").waitFor();
  assert.equal(await lib.locator(".saved").count(), 0);
  console.log("OK");
} finally {
  await browser.close();
}
