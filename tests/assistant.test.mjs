import test from "node:test";
import assert from "node:assert/strict";
import {
  actionPlan,
  summary,
  validProgress,
  reconcile,
} from "../shared/actions.mjs";
import { demo } from "../shared/engine.mjs";
import { samplePrices } from "../shared/prices.mjs";
import { parseHiring } from "../src/hiring.js";
const args = { min: [0, 0, 0], budget: 0, review: false, rows: demo };
test("presupuestos bilingües, mínimos y perfiles desconocidos", () => {
  const parse = (text) =>
    parseHiring({ text, unit: "USD", rate: 20 }, { args, profiles: [] });
  const a = parse(
    "¿Puedo contratar 5 desarrolladores y 3 diseñadores con 100 USD?",
  );
  assert.deepEqual(a.scenario.min, [5, 3, 0]);
  assert.equal(a.scenario.budget, 100);
  assert.deepEqual(
    parse("Can I hire five developers and three designers with 2,000 MXN?"),
    a,
  );
  assert.equal(parse("contratar 5 dentistas con $90"), null);
  assert.equal(parse("contratar con $1001"), null);
});
test("se descuentan solo licencias restantes y se valida el avance", () => {
  const tasks = actionPlan(demo, samplePrices);
  assert.deepEqual(summary(tasks), [29175, 0, 0]);
  const progress = [[2, 2, 1500]];
  assert.ok(validProgress(demo, samplePrices, progress));
  assert.equal(summary(actionPlan(demo, samplePrices, progress))[2], 1500);
  assert.ok(!validProgress(demo, samplePrices, [[2, 2, 90000]]));
  assert.deepEqual(reconcile(demo, samplePrices, progress, demo, []), []);
});
