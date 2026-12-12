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
import { totals, validate } from "../shared/engine.mjs";
test("el gasto global incluye Zendesk y la capacidad solo cambia para perfiles vinculados", () => {
  const rows = [...demo, [10, 9, 2, 25.5, "Zendesk", 0]];
  assert.equal(totals(rows).monthly, 4440);
  assert.equal(totals(rows).annual, 53280);
  assert.equal(run({ rows }).best.n, 11);
  rows[6][5] = 4;
  const result = run({ rows });
  assert.equal(result.best.n, 9);
  assert.equal(result.next.cost, 25.5);
  assert.equal(result.next.n, 11);
  assert.equal(run({ rows, budget: 25.5 }).best.n, 11);
  assert.ok(
    result.curve.every((p, i) => i === 0 || p.cost >= result.curve[i - 1].cost),
  );
});
test("inventario variable, precios y nombres seguros", () => {
  assert.throws(() => validate([...demo, [5, 1, 0, 9, "JIRA", 1]]));
  assert.throws(() => validate([[5, 1, 0, 9, "=1+2", 1]]));
  assert.throws(() => validate([[5, 1, 0, 9.999, "A", 1]]));
  assert.equal(run({ rows: [[10, 1, 0, 9, "Aplicación", 0]] }).best.n, 0);
  assert.equal(run({ rows: [[10, 1, 0, 9, "Aplicación", 7]] }).best.n, 9);
});

test("los perfiles comparten licencias y respetan sus mínimos", () => {
  const rows = [
    [4, 0, 0, 10, "Slack", 24],
    [2, 0, 0, 25, "Zendesk", 8],
  ];
  const result = run({ rows, min: [0, 0, 0, 1, 2] });
  assert.deepEqual(result.best.roles, [0, 0, 0, 2, 2]);
  assert.deepEqual(result.best.need, [4, 2]);
  assert.equal(result.next.cost, 10);
  assert.throws(() => run({ rows }));
  assert.equal(run({ rows, min: [0, 0, 0, 3, 2] }).best, null);
});
