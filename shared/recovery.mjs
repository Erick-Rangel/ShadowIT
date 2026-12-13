import { solve, nameOf } from "./engine.mjs";

// El plan de referencia conserva presupuesto y mínimos de B. Solo varía la recuperación.
export function recovery(config, selected) {
  const { rows } = config;
  const full = solve({ ...config, review: true }),
    goal = full.best;
  const baseline = solve({ ...config, review: false });
  if (!goal) return null;
  const suggested = rows.map((r, i) =>
    Math.min(r[2], Math.max(0, goal.need[i] - baseline.free[i])),
  );
  const amounts = selected ?? suggested;
  const trial = solve({
    ...config,
    review: true,
    rows: rows.map((r, i) => {
      const n = amounts[i];
      if (!Number.isInteger(n) || n < 0 || n > r[2]) throw Error("invalid");
      return [r[0], r[1], n, ...r.slice(3)];
    }),
  });
  const needed = (result) => result.curve.find((p) => p.n >= goal.n)?.cost;
  const details = rows
    .map((r, i) => ({
      app: nameOf(r, i),
      i,
      available: r[2],
      count: amounts[i],
    }))
    .filter((x) => x.available);
  return {
    goal: goal.n,
    details,
    base: baseline.best?.n ?? null,
    now: trial.best?.n ?? null,
    before: needed(baseline),
    after: needed(trial),
    estimated: full.estimated || baseline.estimated || trial.estimated,
  };
}
