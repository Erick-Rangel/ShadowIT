import { solve, totals, nameOf } from "../shared/engine.mjs";
import { audit } from "../shared/prices.mjs";
import { summary } from "../shared/actions.mjs";
import { hiring, norm } from "./hiring.js";

export function decide(question, ctx) {
  const { args, alt, links, tasks, t, money, unit } = ctx;
  const q = norm(question.text),
    rows = args.rows,
    cash = (x) => money(Math.round(x * 100) / 100) + " " + unit;
  const app = rows
    .map(nameOf)
    .map((n, i) => [norm(n), i])
    .sort(([a], [b]) => b.length - a.length)
    .find(([s]) =>
      (" " + q.replace(/[¿?¡!,.]/g, " ") + " ").includes(" " + s + " "),
    );
  const price = audit(rows, links);
  if (
    /contrat(ar|acion|aciones)|incorpor|capacidad|hire|hiring|capacity|cuantas personas|how many people|presupuesto|budget/.test(
      q,
    )
  )
    return hiring(question, { ...ctx, cash });
  if (/comparar escenarios|compara a|compare a|escenario|scenario/.test(q)) {
    return [
      t("Capacidad por escenario", "Capacity by scenario"),
      [args, alt].map((s, i) => {
        const { best, estimated } = solve(s);
        return (
          (i ? "B" : "A") +
          " · " +
          (best
            ? best.n +
              t(" personas", " people") +
              " · " +
              cash(best.cost) +
              t(" al mes", " per month") +
              (estimated ? t(" (estimación)", " (estimate)") : "")
            : t("Sin plan viable", "No feasible plan"))
        );
      }),
      4,
    ];
  }
  const annual = /anual|annual|year/.test(q),
    factor = annual ? 12 : 1;
  const period = annual
    ? t(" al año", " per year")
    : t(" al mes", " per month");
  const value = (c) => cash((c * factor) / 100);
  if (app) {
    const i = app[1],
      row = rows[i],
      name = nameOf(row, i),
      ref = price.items.find((p) => p.name === name);
    return [
      name + " · " + cash(row[3] * row[0] * factor) + period,
      [
        row[0] +
          t(" licencias contratadas", " purchased seats") +
          " · " +
          (row[0] - row[1]) +
          t(" libres", " free") +
          " · " +
          row[2] +
          t(" por revisar", " to review"),
        ref
          ? ref.plan +
            " · " +
            t("Sobreprecio", "Excess") +
            " " +
            value(ref.excess) +
            period
          : t("Sin referencia pública elegida.", "No list price selected."),
      ],
      1,
    ];
  }
  if (
    /prior|primero|first|revisar|review|accion|action|recommend|recomien/.test(
      q,
    ) &&
    !/ahorr|sav|sobreprecio|excess/.test(q)
  ) {
    const top = tasks.find((x) => !x.status);
    return top
      ? [
          top.app + " · " + value(top.potential) + period,
          [
            t(
              "Mayor oportunidad pendiente. Licencias por revisar",
              "Largest pending opportunity. Seats to review",
            ) +
              " · " +
              top.pending +
              " · " +
              value(top.release),
            t(
              "Renegociación de las restantes",
              "Renegotiation on remaining seats",
            ) +
              " · " +
              value(top.discount),
          ],
          5,
        ]
      : [t("Sin acciones pendientes", "No pending actions"), [], 5];
  }
  if (/sobreprecio|sobrecosto|overpay|excess|list price|precio publico/.test(q))
    return [
      value(price.total) + period,
      [
        price.flagged +
          t(" por encima del precio público de ", " above list price out of ") +
          price.items.length +
          t(" aplicaciones comparadas.", " compared apps."),
      ],
      3,
    ];
  if (/ahorr|sav|recuper|reclaim|reneg|sin uso|idle|waste|desperdic/.test(q)) {
    const [pending, approved, actual] = summary(tasks);
    const release = tasks.reduce(
      (s, x) => s + (x.status === 2 ? 0 : x.release),
      0,
    );
    return [
      value(pending + approved) + period + t(" en estudio", " under review"),
      [
        t("Retirar licencias pendientes", "Remove flagged seats") +
          " · " +
          value(release),
        t("Renegociar solo las restantes", "Renegotiate only remaining seats") +
          " · " +
          value(pending + approved - release),
        t("Ahorro confirmado por el usuario", "User-confirmed savings") +
          " · " +
          value(actual),
      ],
      5,
    ];
  }
  if (/gasto|gastamos|pagamos|spend|bill|cost|pay/.test(q)) {
    const { monthly, annual } = totals(rows);
    return [
      cash(monthly) + t(" al mes", " per month"),
      [
        cash(annual) +
          t(" al año", " per year") +
          " · " +
          rows.length +
          t(" aplicaciones", " apps"),
      ],
      1,
    ];
  }
  return [
    t("No pude interpretar la consulta", "I could not interpret the question"),
    [
      t(
        "Prueba una sugerencia o escribe el nombre de una aplicación del inventario.",
        "Try a suggestion or enter an app name from inventory.",
      ),
    ],
  ];
}
