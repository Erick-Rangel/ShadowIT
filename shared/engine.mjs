export const apps = ["GitHub", "Jira", "Slack", "Figma", "Notion", "Adobe"];
export const demo = [
  [50, 38, 2, 20],
  [60, 52, 1, 10],
  [100, 80, 3, 8],
  [15, 10, 1, 15],
  [90, 76, 2, 10],
  [12, 9, 2, 55],
];

// Los tres bits indican desarrollo, diseño y gestión. Cero solo suma al gasto general.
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
export function validate(rows) {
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
        maskOf(r, i) > 7 ||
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
  validate(rows);
  if (
    !(budget === 0 || priceOK(budget)) ||
    budget > 10000 ||
    typeof review !== "boolean" ||
    !Array.isArray(min) ||
    min.length !== 3 ||
    min.some((x) => !valid(x) || x > 50)
  )
    throw Error("invalid");
  const free = rows.map(([n, a, r]) => n - a + (review ? r : 0)),
    masks = rows.map(maskOf),
    prices = rows.map((r) => Math.round(100 * r[3]));
  const covered = masks.reduce((x, y) => x | y, 0);
  const plans = [];
  // Una sola enumeración obtiene el costo mínimo por tamaño, en centavos.
  for (let d = min[0]; d <= 50; d++)
    for (let s = min[1]; s + d <= 50; s++)
      for (let p = Math.max(min[2], Math.ceil(d / 5)); d + s + p <= 50; p++) {
        if (
          (d && !(covered & 1)) ||
          (s && !(covered & 2)) ||
          (p && !(covered & 4))
        )
          continue;
        const n = d + s + p,
          counts = [0, d, s, d + s, p, d + p, s + p, n];
        let cost = 0,
          gross = 0;
        for (let i = 0; i < masks.length; i++) {
          const q = counts[masks[i]];
          cost += Math.max(0, q - free[i]) * prices[i];
          gross += q * prices[i];
        }
        cost /= 100;
        gross /= 100;
        const old = plans[n];
        if (
          !old ||
          cost < old.cost ||
          (cost === old.cost &&
            (d > old.roles[0] || (d === old.roles[0] && s > old.roles[1])))
        )
          plans[n] = {
            n,
            cost,
            gross,
            roles: [d, s, p],
            need: masks.map((m) => counts[m]),
          };
      }
  // Si dos tamaños cuestan lo mismo, mostramos el mayor que permite esa compra.
  const curve = plans
    .filter(Boolean)
    .filter((p, i, a) => p.cost !== a[i + 1]?.cost);
  const best = curve.findLast((x) => x.cost <= budget) ?? null;
  const next = curve.find((x) => x.n > (best?.n ?? -1)) ?? null;
  return { best, next, required: curve[0] ?? null, free, curve };
}
