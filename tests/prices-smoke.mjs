import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(11000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4192");
  const nav = (i) => p.locator("nav button").nth(i).click();
  await nav(1);
  const total = p.locator(".priceMetrics strong").first();
  assert.equal(await total.innerText(), "$75");
  await p.getByRole("button",{name:"Catálogo de precios"}).click();
  assert.equal(await p.locator(".priceChoice").count(), 20);
  await p.locator(".priceChoice").filter({ hasText: "$8.75" }).click();
  assert.equal(await total.innerText(), "$0");
  await p
    .locator(".priceReview article")
    .filter({ hasText: "Slack" })
    .getByText("Cambiar plan")
    .click();
  await p.locator(".priceChoice").filter({ hasText: "$7.25" }).click();
  await p.locator("select").first().selectOption("MXN");
  await p.locator(".fx input").fill("20");
  await p.locator("select").last().selectOption("en");
  await nav(3);
  assert.equal(await total.innerText(), "$1,500");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.locator(".priceReview").screenshot({ path: "dist/prices.png" });
  console.log("OK");
} finally {
  await browser.close();
}
