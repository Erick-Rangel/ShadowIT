import test from "node:test";
import assert from "node:assert/strict";
import { example } from "../shared/examples.mjs";
for (const en of [true, false])
  for (const [size, expected] of [
    [1, [3, 50, 1, 24]],
    [20, [60, 560, 5, 48]],
    [200, [600, 5600, 23, 228]],
  ]) {
    test("Cruce de " + size + " personas en " + (en ? "EN" : "ES"), () => {
      const { info, monthly, count, value } = example(size, en);
      assert.deepEqual([info.count, monthly, count, value], expected);
    });
  }
