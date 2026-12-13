import test from "node:test";
import assert from "node:assert/strict";
import { demo } from "../shared/engine.mjs";
import { recovery } from "../shared/recovery.mjs";
test("recuperación parcial sin modificar el inventario", () => {
  const config = { rows: demo, min: [0, 0, 0], budget: 0, review: true };
  const x = recovery(config);
  assert.deepEqual([x.base, x.now, x.before, x.after], [11, 14, 30, 0]);
  assert.deepEqual(
    x.details.map((x) => x.count),
    [0, 1, 0, 0, 0, 2],
  );
  assert.equal(recovery(config, [0, 1, 0, 0, 0, 0]).now, 12);
  assert.equal(recovery(config, [0, 0, 0, 0, 0, 0]).after, 30);
  assert.throws(() => recovery(config, [0, 2, 0, 0, 0, 0]));
  assert.equal(recovery({ ...config, min: [50, 1, 0] }), null);
});
