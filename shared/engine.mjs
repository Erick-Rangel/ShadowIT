export const apps = ["GitHub", "Jira", "Slack", "Figma", "Notion", "Adobe"];
export const demo = [
  [50, 38, 2, 20],
  [60, 52, 1, 10],
  [100, 80, 3, 8],
  [15, 10, 1, 15],
  [90, 76, 2, 10],
  [12, 9, 2, 55],
];
// Cada fila contiene contratadas, asignadas, pendientes dentro de asignadas y precio mensual en USD.
export function solve({ rows, budget, review, min }) {
  const valid = (x) => Number.isInteger(x) && x >= 0;
  if (
    !Array.isArray(rows) ||
    rows.length !== 6 ||
    rows.some(
      (r) =>
        !Array.isArray(r) ||
        r.length !== 4 ||
        r.some((x) => !valid(x) || x > 100000) ||
        r[0] < r[1] ||
        r[1] < r[2] ||
        !r[3],
    ) ||
    !valid(budget) ||
    budget > 10000 ||
    typeof review !== "boolean" ||
    !Array.isArray(min) ||
    min.length !== 3 ||
    min.some((x) => !valid(x) || x > 50)
  )
    throw Error("invalid");
  const free = rows.map(([n, a, r]) => n - a + (review ? r : 0));
  let best = null,
    next = null,
    required = null;
  const plans = [];
  for (let d = min[0]; d <= 50; d++)
    for (let s = min[1]; s + d <= 50; s++)
      for (let p = Math.max(min[2], Math.ceil(d / 5)); d + s + p <= 50; p++) {
        const n = d + s + p,
          need = [d, d + p, n, s, n, s];
        let cost = 0,
          gross = 0;
        for (let i = 0; i < 6; i++) {
          cost += Math.max(0, need[i] - free[i]) * rows[i][3];
          gross += need[i] * rows[i][3];
        }
        const old = plans[n];
        if (!old || cost < old.cost || (cost === old.cost && d > old.roles[0]))
          plans[n] = { n, cost, gross, roles: [d, s, p], need };
      }
  for (const plan of plans)
    if (plan) {
      required ??= plan;
      if (plan.cost <= budget) best = plan;
      else {
        next = plan;
        break;
      }
    }
  return { best, next, required, free };
}
