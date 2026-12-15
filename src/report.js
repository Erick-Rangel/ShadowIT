import { actionPlan, summary, stages } from "../shared/actions.mjs";
import { audit, checked, label } from "../shared/prices.mjs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { totals, nameOf, solve } from "../shared/engine.mjs";
import { findings } from "../shared/analysis.mjs";
export async function downloadReport({
  progress = [],
  links = [],
  args,
  alt,
  unit,
  rate,
  fix,
  t,
  money,
  roles,
  en,
  info,
}) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.07, 0.17, 0.19),
    teal = rgb(0.02, 0.43, 0.32),
    pale = rgb(0.91, 0.97, 0.94),
    white = rgb(1, 1, 1),
    gray = rgb(0.3, 0.39, 0.43);
  const { rows } = args,
    { best: a, curve, next, estimated } = solve(args),
    { best: b, estimated: estimateB } = solve(alt);
  const sum = totals(rows),
    issues = findings(rows, info);
  let page;
  function txt(
    value,
    x,
    y,
    size = 11,
    font = regular,
    color = ink,
    width = 510,
    right = false,
  ) {
    const str = String(value);
    size = Math.min(
      size,
      (width * size) / Math.max(0.1, font.widthOfTextAtSize(str, size)),
    );
    page.drawText(str, {
      x: right ? x - font.widthOfTextAtSize(str, size) : x,
      y: 842 - y,
      size,
      font,
      color,
    });
  }
  function box(x, y, w, h, color) {
    page.drawRectangle({ x, y: 842 - y - h, width: w, height: h, color });
  }
  function start(title) {
    page = doc.addPage([595, 842]);
    box(0, 0, 595, 84, ink);
    txt("ShadowIT", 36, 31, 14, bold, rgb(0.75, 1, 0.55));
    txt(title, 36, 62, 22, bold, white, 400);
    txt(
      new Date().toLocaleDateString(en ? "en-US" : "es-MX") + "   /   " + unit,
      559,
      31,
      10,
      regular,
      white,
      150,
      true,
    );
    box(36, 792, 523, 1, pale);
    txt(
      t("Simulación de licencias", "License simulation") +
        "   /   " +
        unit +
        (unit === "MXN"
          ? "   /   " +
            (fix && !fix.manual
              ? "FIX " + fix.date
              : t("Tasa manual", "Manual rate")) +
            "  1 USD = " +
            rate +
            " MXN"
          : ""),
      36,
      812,
      10,
      regular,
      gray,
    );
    txt(doc.getPageCount(), 559, 812, 10, bold, teal, 50, true);
  }
  start(t("Informe ejecutivo", "Executive report"));
  const cards = [
    [t("Gasto mensual", "Monthly spend"), sum.monthly],
    [t("Proyección anual", "Annual projection"), sum.annual],
    [
      t("Por revisar al mes", "Monthly value to review"),
      issues.reduce((s, x) => s + x.value, 0),
    ],
  ];
  cards.forEach(([l, v], i) => {
    const x = 36 + 177 * i;
    box(x, 105, 169, 66, pale);
    txt(l, x + 10, 126, 10, regular, teal);
    txt(money(v), x + 10, 153, 19, bold, ink, 147);
  });
  txt(t("Capacidad de contratación", "Hiring capacity"), 36, 204, 16, bold);
  const compare = [
    [
      t("Condiciones", "Conditions"),
      t("A · Actual", "A · Current"),
      t("B · Alternativa", "B · Alternative"),
    ],
    [
      t("Presupuesto adicional mensual", "Additional monthly budget"),
      money(args.budget),
      money(alt.budget),
    ],
    [
      t("Recuperar licencias pendientes", "Reclaim pending seats"),
      ...[args, alt].map((c) => (c.review ? t("Sí", "Yes") : t("No", "No"))),
    ],
    [
      t("Personas adicionales", "Additional hires"),
      ...[a, b].map((p) => p?.n ?? t("Sin solución", "Infeasible")),
    ],
    ...roles.map((name, i) => [
      name,
      ...[a, b].map(
        (p, k) =>
          (p?.roles[i] ?? "-") +
          " (" +
          t("mín. ", "min. ") +
          [args, alt][k].min[i] +
          ")",
      ),
    ]),
    [
      t("Compra mensual necesaria", "Monthly purchase required"),
      ...[a, b].map((p) => (p ? money(p.cost) : "-")),
    ],
    [
      t("Compra evitada al mes", "Monthly purchase avoided"),
      ...[a, b].map((p) => (p ? money(p.gross - p.cost) : "-")),
    ],
  ];
  const details = roles.length > 5 ? compare.splice(4, roles.length) : [];
  if (details.length)
    compare.push([
      t("Perfiles profesionales", "Job roles"),
      t("Ver pág. 2", "See p. 2"),
      "",
    ]);
  if (estimated || estimateB)
    txt(
      t(
        "Capacidad estimada. Puede existir una combinación mejor.",
        "Estimated capacity. A better mix may exist.",
      ),
      36,
      187,
      10,
      regular,
      teal,
    );
  const height = 204 / compare.length;
  compare.forEach((r, i) => {
    if (i % 2 === 0) box(36, 217 + height * i, 523, height, pale);
    r.forEach((v, k) =>
      txt(
        v,
        [43, 395, 550][k],
        221 + height * (i + 0.5),
        11,
        !i || i === 3 ? bold : regular,
        ink,
        k ? 130 : 215,
        !!k,
      ),
    );
  });
  txt(
    t("Capacidad frente a presupuesto · A", "Capacity vs. budget · A"),
    36,
    450,
    15,
    bold,
  );
  const pts = curve.filter((x) => x.cost <= 1000);
  const x = (v) => 70 + v * 0.46,
    y = (n) => 590 - (110 * n) / Math.max(1, pts.at(-1)?.n || 0);
  for (const n of [0, pts.at(-1)?.n || 1]) {
    box(70, y(n), 460, 1, pale);
    txt(n, 60, y(n) + 3, 10, regular, gray, 30, true);
  }
  pts.forEach((p, i) => {
    const prev = pts[i - 1];
    if (prev) box(x(p.cost), y(p.n), 2, y(prev.n) - y(p.n) + 2, teal);
    box(
      x(p.cost),
      y(p.n),
      x(pts[i + 1]?.cost ?? 1000) - x(p.cost) + 2,
      2,
      teal,
    );
  });
  if (!pts.length)
    txt(
      t(
        "Ningún equipo viable en este intervalo",
        "No feasible team in this range",
      ),
      95,
      536,
    );
  if (a)
    page.drawCircle({
      x: x(args.budget),
      y: 842 - y(a.n),
      size: 5,
      color: ink,
    });
  for (const v of [0, 250, 500, 750, 1000])
    txt(money(v), x(v) - 14, 611, 10, regular, gray, 80);
  txt(t("Próximos pasos", "Next steps"), 36, 652, 15, bold);
  txt(
    next
      ? t("Para alcanzar ", "To reach ") +
          next.n +
          t(
            " personas, el presupuesto mensual propuesto es ",
            " people, the proposed monthly budget is ",
          ) +
          money(next.cost) +
          "."
      : t(
          "Revisa los perfiles y el límite de 50 personas.",
          "Check role requirements and the 50-person limit.",
        ),
    36,
    679,
    12,
    bold,
    teal,
  );
  txt(
    issues.length
      ? t("Prioriza la revisión de ", "Review first: ") +
          issues[0].app +
          " · " +
          t("Valor mensual del grupo: ", "Monthly group value: ") +
          money(issues[0].value)
      : t("Sin licencias pendientes.", "No pending seats."),
    36,
    703,
  );
  txt(
    t(
      "La recuperación requiere aprobación. El valor en revisión no supone una reducción de la factura.",
      "Reclaiming seats requires approval. The value under review is not a bill reduction.",
    ),
    36,
    738,
    10,
    regular,
    gray,
  );
  txt(
    t(
      "La proyección anual multiplica por doce el gasto mensual actual.",
      "Annual projection is twelve times the current monthly spend.",
    ),
    36,
    756,
    10,
    regular,
    gray,
  );
  if (details.length) {
    start(t("Perfiles profesionales", "Job roles"));
    [compare[0], ...details].forEach((row, i) => {
      const y = 110 + 30 * i;
      if (i % 2 === 0) box(36, y, 523, 30, pale);
      row.forEach((v, k) =>
        txt(
          v,
          [43, 395, 550][k],
          y + 19,
          11,
          i ? regular : bold,
          ink,
          k ? 130 : 215,
          !!k,
        ),
      );
    });
  }
  for (let offset = 0; offset < rows.length; offset += 21) {
    start(t("Inventario de la empresa", "Company inventory"));
    txt(
      rows.length +
        t(" aplicaciones · ", " applications · ") +
        sum.licenses +
        t(" licencias contratadas", " purchased seats"),
      36,
      119,
      14,
      bold,
    );
    const line = (r, i) => {
      if (i % 2 === 0) box(36, 138 + i * 27, 523, 27, pale);
      r.forEach((v, j) =>
        txt(
          v,
          [43, 264, 332, 402, 464, 552][j],
          156 + i * 27,
          10,
          i ? regular : bold,
          ink,
          [149, 67, 63, 65, 58, 83][j],
          j !== 0,
        ),
      );
    };
    line(
      [
        t("Aplicación", "App"),
        t("Contratadas", "Purchased"),
        t("Asignadas", "Assigned"),
        t("Por revisar", "To review"),
        t("Precio", "Unit price"),
        t("Mensual", "Monthly"),
      ],
      0,
    );
    rows
      .slice(offset, offset + 21)
      .forEach((r, i) =>
        line(
          [
            nameOf(r, offset + i),
            ...r.slice(0, 3),
            money(r[3]),
            money(r[0] * r[3]),
          ],
          i + 1,
        ),
      );
    if (offset === 0 && rows.length <= 12 && sum.monthly > 0) {
      const ranked = rows
        .map((r, i) => ({ name: nameOf(r, i), cost: r[0] * r[3] }))
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 5);
      const y = 210 + rows.length * 27;
      txt(
        t(
          "Mayor gasto mensual por aplicación",
          "Highest monthly spend by application",
        ),
        36,
        y,
        14,
        bold,
      );
      ranked.forEach((r, i) => {
        const top = y + 33 + i * 30;
        txt(r.name, 36, top, 11, regular, ink, 137);
        box(184, top - 9, 206, 9, pale);
        box(184, top - 9, (206 * r.cost) / ranked[0].cost, 9, teal);
        txt(money(r.cost), 484, top, 11, bold, ink, 86, true);
        txt(
          ((100 * r.cost) / sum.monthly).toFixed(1) + "%",
          552,
          top,
          11,
          regular,
          gray,
          57,
          true,
        );
      });
      txt(
        t(
          "El porcentaje corresponde al gasto mensual total de la empresa.",
          "Percentages are shares of total monthly company spend.",
        ),
        36,
        y + 188,
        10,
        regular,
        gray,
      );
    }
    txt(
      t("Gasto mensual total", "Total monthly spend") +
        " · " +
        money(sum.monthly),
      36,
      768,
      13,
      bold,
      teal,
    );
  }

  const { items, total } = audit(rows, links);
  if (items.length) {
    start(t("Revisión de precios", "Price review"));
    txt(
      t(
        "Precios públicos de EE. UU. verificados el ",
        "US list prices checked on ",
      ) +
        checked +
        " · " +
        unit,
      36,
      115,
      11,
      regular,
      teal,
    );
    txt(
      t("Exceso mensual", "Monthly excess") + "   " + money(total / 100),
      36,
      151,
      15,
      bold,
    );
    txt(
      t("Proyección anual", "Annual projection") +
        "   " +
        money((total * 12) / 100),
      36,
      178,
      15,
      bold,
    );
    const header = [
      t("Aplicación y plan", "App and plan"),
      t("Licencias", "Seats"),
      t("Contrato", "Contract"),
      t("Público", "List"),
      t("Exceso", "Excess"),
    ];
    [
      header,
      ...items.map((p) => [
        p.name + " · " + label(p, t),
        p.seats,
        money(p.paid / 100),
        money(p.cents / 100),
        money(p.excess / 100),
      ]),
    ].forEach((row, i) => {
      const y = 210 + i * 45;
      if (i % 2 === 0) box(36, y, 523, 45, pale);
      row.forEach((v, k) =>
        txt(
          v,
          [42, 312, 383, 448, 552][k],
          y + 18,
          10,
          i ? regular : bold,
          ink,
          [218, 47, 65, 60, 98][k],
          !!k,
        ),
      );
      if (i) txt(items[i - 1].url, 42, y + 34, 9, regular, teal);
    });
    txt(
      t(
        "Contrato y precio público por licencia al mes. Exceso mensual sobre todas las contratadas.",
        "Monthly contract and list prices per seat. Monthly excess covers all purchased seats.",
      ),
      36,
      562,
      11,
    );
    txt(
      t(
        "Verifica plan, plazo, impuestos y extras. Evita sumar esta diferencia al valor de licencias sin uso.",
        "Check plan, term, tax and extras. Do not add this difference to the value of idle seats.",
      ),
      36,
      587,
      11,
    );
  }

  const tasks = actionPlan(rows, links, progress);
  const amounts = summary(tasks);
  for (let i = 0; i < tasks.length; i += 18) {
    start(t("Plan de acciones", "Action plan"));
    txt(
      t(
        "Estimaciones mensuales al retirar licencias pendientes y renegociar las restantes.",
        "Monthly estimates from removing flagged seats and renegotiating the rest.",
      ),
      36,
      114,
    );
    txt(
      t("Pendiente", "Pending") +
        " " +
        money(amounts[0] / 100) +
        "   ·   " +
        t("Aprobado", "Approved") +
        " " +
        money(amounts[1] / 100) +
        "   ·   " +
        t("Confirmado", "Confirmed") +
        " " +
        money(amounts[2] / 100),
      36,
      143,
      12,
      bold,
      teal,
    );
    const headings = [
      t("Aplicación", "App"),
      t("Estado", "Status"),
      t("Potencial", "Potential"),
      t("Confirmado", "Confirmed"),
    ];
    [
      headings,
      ...tasks
        .slice(i, i + 18)
        .map((x) => [
          x.app,
          stages(t)[x.status],
          money(x.potential / 100),
          x.status === 2 ? money(x.actual / 100) : "-",
        ]),
    ].forEach((row, j) => {
      const y = 166 + 30 * j;
      if (j % 2 === 0) box(36, y, 523, 30, pale);
      row.forEach((v, k) =>
        txt(
          v,
          [43, 212, 415, 550][k],
          y + 19,
          11,
          j ? regular : bold,
          ink,
          [160, 95, 101, 130][k],
          k > 1,
        ),
      );
    });
    txt(
      t(
        "El usuario registra los importes confirmados. No se modifican suscripciones.",
        "Confirmed amounts are user-reported. Subscriptions remain unchanged.",
      ),
      36,
      766,
      10,
      regular,
      gray,
    );
  }
  const url = URL.createObjectURL(
    new Blob([await doc.save()], { type: "application/pdf" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "ShadowIT-" + unit + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
