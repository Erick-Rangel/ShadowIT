import test from "node:test";
import assert from "node:assert/strict";
import Papa from "papaparse";
import { join, samples } from "../shared/join.mjs";
import { demo } from "../shared/engine.mjs";
const run = (x) => join(x.map((r) => Papa.unparse(r)));
test("plantillas y baja con inactividad sin duplicación", () => {
  for (const lang of [true, false]) {
    const x = run(samples(lang));
    assert.deepEqual(x.rows, demo);
    assert.equal(x.details[1].entries[0].reason, "former");
  }
});
test("90 días inclusive", () => {
  let s = samples(false);
  s[2][3][2] = 90;
  assert.equal(run(s).rows[0][2], 3);
});
test("rechaza claves y cantidades inválidas", () => {
  for (const [col, value, pattern] of [
    [0, "E099", /unknown/],
    [0, "E001", /duplicate/],
    [2, -1, /value/],
  ]) {
    let s = samples(true);
    s[2][2][col] = value;
    assert.throws(() => run(s), pattern);
  }
  let s = samples(false);
  s[1][1][1] = 1;
  assert.throws(() => run(s), /excess/);
});
test("cruza una suscripción adicional y respeta los días de inactividad", () => {
  const data = samples(true);
  data[1].push(["Zendesk", 10, 25.5]);
  data[2].push(["E002", "Zendesk", 120]);
  assert.deepEqual(run(data).rows.at(-1), [10, 1, 1, 25.5, "Zendesk", 0]);
});
