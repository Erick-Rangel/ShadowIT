import { test } from "node:test";
import assert from "node:assert/strict";
import { solve, demo } from "../shared/engine.mjs";
const run = (opts = {}) =>
  solve({ rows: demo, budget: 0, review: false, min: [0, 0, 0], ...opts });
test("capacidad y valor mensual", () => {
  const { best, next } = run();
  assert.deepEqual(best.roles, [6, 3, 2]);
  assert.equal(best.gross, 608);
  assert.equal(next.cost, 10);
});
test("no cuenta pendientes dos veces", () => {
  assert.equal(run({ review: true }).best.n, 14);
  assert.throws(() => run({ rows: demo.map(() => [1, 0, 1, 1]) }));
});
test("mínimos y límites", () => {
  assert.equal(run({ min: [7, 0, 0] }).best, null);
  assert.equal(run({ budget: 10 }).best.n, 12);
  assert.equal(run({ budget: 10000 }).best.n, 50);
});
test("presupuesto creciente", () => {
  let last = 0;
  for (let budget = 0; budget <= 500; budget += 25) {
    const { best } = run({ budget });
    assert.ok(
      best.n >= last &&
        best.cost <= budget &&
        best.roles[0] <= 5 * best.roles[2],
    );
    last = best.n;
  }
});
