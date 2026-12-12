import { nameOf } from "./engine.mjs";
// Las filas consolidadas no permiten deducir el motivo de la revisión.
export function findings(rows, info) {
  return rows
    .flatMap(([, , pending, price], i) => {
      if (!pending) return [];
      const base = { i, app: nameOf(rows[i], i), price };
      if (!info?.details[i])
        return [
          {
            ...base,
            reason: "unknown",
            count: pending,
            value: pending * price,
            entries: [],
          },
        ];
      return ["former", "idle"].flatMap((reason) => {
        const entries = info.details[i].entries.filter(
          (x) => x.reason === reason,
        );
        return entries.length
          ? [
              {
                ...base,
                reason,
                entries,
                count: entries.length,
                value: entries.length * price,
              },
            ]
          : [];
      });
    })
    .sort((a, b) => b.value - a.value);
}
export function outcome(plan) {
  if (!plan) return null;
  return [plan.n, plan.cost, plan.gross - plan.cost, ...plan.roles];
}
