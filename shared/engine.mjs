export const apps = ["GitHub", "Jira", "Slack", "Figma", "Notion", "Adobe"];
export const demo = [
  [50, 38, 2, 20],
  [60, 52, 1, 10],
  [100, 80, 3, 8],
  [15, 10, 1, 15],
  [90, 76, 2, 10],
  [12, 9, 2, 55],
];

// Los tres primeros bits indican desarrollo, diseño y gestión. Cero solo suma al gasto general.
const defaults = [1, 5, 7, 2, 7, 2];
export const nameOf = (row, i) => row[4] ?? apps[i];
export const maskOf = (row, i) => row[5] ?? defaults[i];
export const defaultMask = (name) => defaults[apps.indexOf(name)] ?? 0;
export const validName = (x) =>
  typeof x === "string" &&
  /^[A-Za-z0-9À-ÖØ-öø-ÿ][A-Za-z0-9À-ÖØ-öø-ÿ ._+&()/-]{0,39}$/.test(x) &&
  x.trim() === x;
const valid = (x) => Number.isInteger(x) && x >= 0;
export const priceOK = (x) =>
  Number.isFinite(x) &&
  x > 0 &&
  x <= 100000 &&
  Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;

export const maxProfiles = 2;
export function validProfiles(list) {
  if (!Array.isArray(list) || list.length > maxProfiles) return false;
  const used = new Set([
    "desarrollo",
    "diseño",
    "gestión",
    "development",
    "design",
    "management",
  ]);
  for (const pair of list) {
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      pair.some(
        (n) => !validName(n) || n.length > 24 || used.has(n.toLowerCase()),
      )
    )
      return false;
    pair.forEach((n) => used.add(n.toLowerCase()));
  }
  return true;
}
export function validate(rows, count = 3 + maxProfiles) {
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    rows.length > 50 ||
    rows.some(
      (r, i) =>
        !Array.isArray(r) ||
        !(r.length === 6 || (r.length === 4 && i < 6)) ||
        !validName(nameOf(r, i)) ||
        !valid(maskOf(r, i)) ||
        maskOf(r, i) >= 2 ** count ||
        r.slice(0, 3).some((x) => !valid(x) || x > 100000) ||
        r[0] < r[1] ||
        r[1] < r[2] ||
        !priceOK(r[3]),
    ) ||
    new Set(rows.map(nameOf).map((x) => x.toLowerCase())).size !== rows.length
  )
    throw Error("invalid");
}
export function totals(rows) {
  const monthly =
    rows.reduce((s, r) => s + r[0] * Math.round(r[3] * 100), 0) / 100;
  return {
    monthly,
    annual: monthly * 12,
    licenses: rows.reduce((s, r) => s + r[0], 0),
  };
}
export function solve({ rows, budget, review, min }) {
  if (
    !(budget === 0 || priceOK(budget)) ||
    budget > 10000 ||
    typeof review !== "boolean" ||
    !Array.isArray(min) ||
    min.length < 3 ||
    min.length > 3 + maxProfiles ||
    min.some((x) => !valid(x) || x > 50)
  )
    throw Error("invalid");
  validate(rows, min.length);
  const free = rows.map(([n, a, r]) => n - a + (review ? r : 0)),
    masks = rows.map(maskOf),
    prices = rows.map((r) => Math.round(100 * r[3]));
  const covered = masks.reduce((x, y) => x | y, 0);

  // Agrupamos por perfiles compartidos. Cada grupo se cobra una vez, al fijar su último perfil.
  const groups = Array.from(min, () => new Map());
  masks.forEach((mask, i) => {
    if (!mask) return;
    const group = groups[Math.floor(Math.log2(mask))];
    if (!group.has(mask)) group.set(mask, new Float64Array(51));
    const costs = group.get(mask);
    for (let n = free[i] + 1; n <= 50; n++)
      costs[n] += (n - free[i]) * prices[i];
  });
  const tables = groups.map((g) =>
    Array.from(g, ([mask, costs]) => ({ mask, costs })),
  );
  const plans = [],
    counts = new Uint8Array(1 << min.length),
    roles = min.slice();
  // El recorrido descendente deshace empates en orden de perfil.
  function visit(k, total, spent) {
    const bit = 1 << k;
    const lower = k === 2 ? Math.max(min[k], Math.ceil(roles[0] / 5)) : min[k];
    for (let q = covered & bit ? 50 - total : 0; q >= lower; q--) {
      roles[k] = q;
      const n = total + q;
      let cost = spent;
      for (const { mask, costs } of tables[k])
        cost += costs[counts[mask - bit] + q];
      if (k + 1 < roles.length) {
        for (let j = 0; j < bit; j++) counts[bit + j] = counts[j] + q;
        visit(k + 1, n, cost);
      } else if (!plans[n] || plans[n].cents > cost) {
        plans[n] = { n, cents: cost, roles: roles.slice() };
      }
    }
  }
  visit(0, 0, 0);
  plans.forEach(({ n, cents, roles }) => {
    const need = masks.map((m) =>
      roles.reduce((sum, q, k) => sum + ((m >> k) & 1) * q, 0),
    );
    plans[n] = {
      n,
      cost: cents / 100,
      gross: need.reduce((sum, q, i) => sum + q * prices[i], 0) / 100,
      roles,
      need,
    };
  });
  // Si dos tamaños cuestan lo mismo, mostramos el mayor que permite esa compra.
  const curve = plans
    .filter(Boolean)
    .filter((p, i, a) => p.cost !== a[i + 1]?.cost);
  const best = curve.findLast((x) => x.cost <= budget) ?? null;
  const next = curve.find((x) => x.n > (best?.n ?? -1)) ?? null;
  return { best, next, required: curve[0] ?? null, free, curve };
}
