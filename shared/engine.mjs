import { optimize, enumerate } from "./optimizer.mjs";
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

export const maxProfiles = 17;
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
// El presupuesto solo elige un punto de la curva. La caché no contiene nombres.
const cache = new Map();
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

  const key = JSON.stringify([min, free, masks, prices]);
  let result = cache.get(key);
  if (!result) {
    const { plans, estimated } =
      optimize(min, masks, free, prices, covered) ??
      enumerate(min, masks, free, prices, covered);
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

    // Eliminar equipos dominados por otro mayor con igual o menor costo.
    const curve = [];
    for (let i = plans.length - 1; i >= 0; i--)
      if (plans[i] && (!curve.length || plans[i].cost < curve.at(-1).cost))
        curve.push(plans[i]);
    result = { curve: curve.reverse(), estimated };
    if (cache.size >= 8) cache.delete(cache.keys().next().value);
    cache.set(key, result);
  }
  const { curve, estimated } = result;
  const best = curve.findLast((x) => x.cost <= budget) ?? null;
  const next = curve.find((x) => x.n > (best?.n ?? -1)) ?? null;
  return { best, next, required: curve[0] ?? null, free, curve, estimated };
}
