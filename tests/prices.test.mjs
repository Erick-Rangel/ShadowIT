import test from "node:test";
import assert from "node:assert/strict";
import { audit, validLinks, prices, samplePrices } from "../shared/prices.mjs";
import { demo } from "../shared/engine.mjs";
test("las diferencias favorables no compensan los sobrecostos ni alteran los contratos", () => {
  const rows = [
    [100, 80, 0, 62, "Zendesk", 0],
    ...demo.map((r, i) => [
      ...r,
      ["GitHub", "Jira", "Slack", "Figma", "Notion", "Adobe"][i],
      0,
    ]),
  ];
  const { items, total, flagged } = audit(rows, ["zd-suite", ...samplePrices]);
  assert.equal(total, 77500);
  assert.equal(flagged, 2);
  assert.equal(items[0].excess, 70000);
  assert.equal(audit(rows, ["zd-suite-m"]).total, 0);
  assert.equal(rows[0][3], 62);
});
test("solo se admiten planes válidos de cada aplicación una vez", () => {
  assert.ok(validLinks(demo, samplePrices));
  for (const ids of [
    ["sl-pro-y", "sl-pro-m"],
    ["zd-suite"],
    ["unknown"],
    "sl-pro-m",
  ])
    assert.equal(validLinks(demo, ids), false);
  assert.equal(new Set(prices.map((p) => p.id)).size, prices.length);
  assert.equal(audit(demo, []).items.length, 0);
});
