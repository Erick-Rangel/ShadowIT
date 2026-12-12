import test from "node:test";
import assert from "node:assert/strict";
import { findings, outcome } from "../shared/analysis.mjs";
import { demo, solve } from "../shared/engine.mjs";
import { sampleJoin } from "../shared/join.mjs";
test("el valor revisable coincide con el consolidado y cada asignación cuenta una vez", () => {
  for (const info of [sampleJoin, null]) {
    const list = findings(demo, info);
    assert.equal(
      list.reduce((a, r) => a + r.value, 0),
      219,
    );
    assert.equal(
      list.reduce((a, r) => a + r.count, 0),
      11,
    );
  }
  assert.equal(
    findings(demo, sampleJoin).filter((r) => r.reason === "former").length,
    6,
  );
  assert.deepEqual(
    findings(
      demo.map(([a, b, , c]) => [a, b, 0, c]),
      null,
    ),
    [],
  );
});
test("la comparación separa compras evitadas de costos y planes inviables", () => {
  const args = { rows: demo, budget: 0, review: false, min: [0, 0, 0] };
  assert.deepEqual(outcome(solve(args).best), [11, 0, 608, 6, 3, 2]);
  assert.equal(outcome(solve({ ...args, review: true }).best)[0], 14);
  assert.equal(outcome(solve({ ...args, min: [30, 30, 0] }).best), null);
});
