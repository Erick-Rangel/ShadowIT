import test from "node:test";
import assert from "node:assert/strict";
import { solve, validProfiles } from "../shared/engine.mjs";
import { enumerate, optimize } from "../shared/optimizer.mjs";

test("la programación dinámica coincide con el recorrido exhaustivo, incluidos los empates", () => {
  let seed = 438;
  const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let run = 0; run < 100; run++) {
    const count = 3 + random(5),
      min = Array(count).fill(0);
    // Acotamos el espacio de referencia para que la prueba sea rápida.
    min[2] = 34;
    min[0] = random(3);
    const masks = Array.from({ length: 10 }, () => random(2 ** count));
    const free = masks.map((m) => random(20) + (m & 4 ? 32 : 0)),
      prices = masks.map(() => random(10) + 1);
    const covered = masks.reduce((a, b) => a | b);
    const actual = optimize(min, masks, free, prices, covered);
    if (actual && !actual.estimated)
      assert.deepEqual(
        actual.plans,
        enumerate(min, masks, free, prices, covered).plans,
      );
  }
});
test("20 perfiles, restricciones, caché de presupuesto y límites", () => {
  const min = Array(20).fill(1),
    rows = min.map((_, i) => [2, 0, 0, i + 1, "App " + i, 1 << i]);
  const args = { min, rows, review: false, budget: 0 };
  const result = solve(args);
  assert.equal(result.estimated, false);
  assert.equal(result.best.n, 40);
  assert.equal(result.curve, solve({ ...args, budget: 100 }).curve);
  assert.equal(solve({ ...args, budget: 1 }).best.n, 41);
  assert.throws(() => solve({ ...args, min: [...min, 0] }));
  assert.equal(validProfiles(min.map((_, i) => ["A" + i, "B" + i])), false);
});
test("con cruces densos las estimaciones son realizables y los costos se verifican en centavos", () => {
  const min = Array(20).fill(0);
  min[19] = 2;
  const rows = Array.from({ length: 50 }, (_, i) => [
    10 + (i % 20),
    3,
    1,
    12.34,
    "A" + i,
    Math.floor(1048575 * Math.abs(Math.sin(i + 1))),
  ]);
  const { estimated, curve } = solve({ rows, min, review: true, budget: 100 });
  assert.equal(estimated, true);
  assert.ok(curve.length);
  for (const p of curve) {
    assert.ok(p.roles[0] <= p.roles[2] * 5 && p.roles[19] >= 2);
    assert.equal(
      p.n,
      p.roles.reduce((a, b) => a + b),
    );
    const cents = rows.reduce((sum, row, i) => {
      const used = p.roles.reduce((s, x, k) => s + ((row[5] >> k) & 1) * x, 0);
      assert.equal(p.need[i], used);
      return sum + 1234 * Math.max(0, used - row[0] + 2);
    }, 0);
    assert.equal(p.cost, cents / 100);
  }
});
