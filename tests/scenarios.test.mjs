import test from "node:test";
import assert from "node:assert/strict";
import { scenarioAPI, memoryStore } from "../server/scenarios.mjs";
import { demo } from "../shared/engine.mjs";
const token = "f".repeat(64),
  current = { budget: 0, min: [0, 0, 0], review: false };
const input = {
  action: "save",
  token,
  rows: demo,
  current,
  alternative: { ...current, budget: 100, review: true },
  name: "Prueba",
  unit: "MXN",
  rate: 20,
};
test("aislamiento, lectura y caducidad", async () => {
  let now = 100;
  const api = scenarioAPI(memoryStore(), () => now);
  const [status, { id }] = await api({ ...input, extra: "no guardar" });
  assert.equal(status, 201);
  const load = { action: "load", token, id };
  assert.equal((await api({ ...load, token: "a".repeat(64) }))[0], 404);
  const data = (await api(load))[1];
  assert.equal(data.extra, undefined);
  assert.deepEqual(data.alternative, input.alternative);
  assert.deepEqual(data.rows, demo);
  now += 30 * 86400;
  assert.equal((await api(load))[0], 404);
  assert.equal((await api({ action: "list", token }))[1].items.length, 0);
});
test("rechaza entradas inválidas, limita la lista y elimina escenarios", async () => {
  const api = scenarioAPI(memoryStore());
  for (const invalid of [
    { rate: -1 },
    { name: "" },
    { token: null },
    { unit: "EUR" },
    { rows: [] },
  ])
    assert.equal((await api({ ...input, ...invalid }))[0], 400);
  for (let i = 0; i < 10; i++) assert.equal((await api(input))[0], 201);
  assert.equal((await api(input))[0], 409);
  const { id } = (await api({ action: "list", token }))[1].items[0];
  assert.equal((await api({ action: "delete", id, token }))[0], 200);
  assert.equal((await api({ action: "load", id, token }))[0], 404);
});
