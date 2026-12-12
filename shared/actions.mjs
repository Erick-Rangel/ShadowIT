import { nameOf } from "./engine.mjs";
import { audit } from "./prices.mjs";

// Un solo expediente por aplicación. Los importes internos son centavos de USD.
export function actionPlan(rows, links, progress = []) {
  const { items } = audit(rows, links);
  return rows
    .flatMap((row, i) => {
      const app = nameOf(row, i),
        ref = items.find((p) => p.name === app);
      const pending = row[2],
        kept = row[0] - pending;
      const release = pending * Math.round(row[3] * 100);
      // Si una plaza se elimina, ya no puede generar un descuento adicional.
      const discount = Math.max(0, ref?.delta ?? 0) * kept;
      if (!release && !discount) return [];
      const [, status, actual] = progress.find((entry) => entry[0] === i) ?? [
        i,
        0,
        0,
      ];
      return [
        {
          i,
          app,
          pending,
          kept,
          release,
          discount,
          potential: release + discount,
          status,
          actual,
          ref,
          spend: row[0] * Math.round(row[3] * 100),
        },
      ];
    })
    .sort((a, b) => b.potential - a.potential);
}
export function validProgress(rows, links, progress) {
  if (!Array.isArray(progress) || progress.length > rows.length) return false;
  const tasks = actionPlan(rows, links),
    seen = new Set();
  return progress.every((entry) => {
    if (!Array.isArray(entry) || entry.length !== 3) return false;
    const [i, state, amount] = entry,
      task = tasks.find((x) => x.i === i);
    if (
      !task ||
      seen.has(i) ||
      ![1, 2].includes(state) ||
      !Number.isSafeInteger(amount) ||
      amount < 0 ||
      amount > task.spend ||
      (state === 1 && amount !== 0)
    )
      return false;
    seen.add(i);
    return true;
  });
}
// Conservar avances solo si el mismo contrato mantiene las condiciones evaluadas.
export function reconcile(rows, links, progress, newRows, newLinks) {
  const next = actionPlan(newRows, newLinks);
  return actionPlan(rows, links, progress).flatMap((a) => {
    const b = next.find((x) => x.app === a.app);
    return a.status &&
      b &&
      a.ref?.id === b.ref?.id &&
      rows[a.i].slice(0, 4).every((x, j) => x === newRows[b.i][j])
      ? [[b.i, a.status, a.actual]]
      : [];
  });
}
export function summary(tasks) {
  const sum = (state, key) =>
    tasks.reduce((s, x) => s + (x.status === state ? x[key] : 0), 0);
  return [sum(0, "potential"), sum(1, "potential"), sum(2, "actual")];
}
export function stages(t) {
  return [
    t("Pendiente", "Pending"),
    t("Aprobada", "Approved"),
    t("Completada", "Completed"),
  ];
}
