import { solve } from "../shared/engine.mjs";
export const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const words = [
  "cero zero",
  "un uno una one",
  "dos two",
  "tres three",
  "cuatro four",
  "cinco five",
  "seis six",
  "siete seven",
  "ocho eight",
  "nueve nine",
  "diez ten",
];
const aliases = [
  [
    "desarrollo",
    "desarrollador",
    "desarrolladores",
    "developer",
    "developers",
    "devs",
    "development",
  ],
  ["diseno", "disenador", "disenadores", "designers", "designer", "design"],
  ["gestion", "gerentes", "gerente", "manager", "managers", "management"],
];

// Interpretación local. Las cantidades por perfil sustituyen los mínimos de A.
export function parseHiring({ text, unit, rate }, { args, profiles }) {
  const names = [...aliases, ...profiles]
    .flatMap((group, i) => group.map((s) => [norm(s), i]))
    .sort(([a], [b]) => b.length - a.length);
  const counts = Array(3 + profiles.length).fill(0);
  let q = norm(text)
    .replace(/\bun presupuesto\b/g, "presupuesto")
    .replace(/\b[a-z]+\b/g, (w) => {
      const i = words.findIndex((group) => group.split(" ").includes(w));
      return i < 0 ? w : String(i);
    });
  let invalid = false,
    requested = false,
    target = 0,
    budget;
  const currency = "usd|mxn|pesos?(?: mexicanos?)?|dolares?|dollars?";
  const amount = "\\d+(?:,\\d{3})*(?:[.,]\\d{1,2})?";
  const read = (raw, code) => {
    const cur = /mxn|peso/.test(code)
      ? "MXN"
      : /usd|dolar|dollar/.test(code)
        ? "USD"
        : unit;
    const value = Number(raw.replace(/,(?=\d{3}\b)/g, "").replace(",", "."));
    const dollars =
      cur === "MXN" ? Math.floor((value * 100) / rate + 1e-8) / 100 : value;
    if (
      budget !== undefined ||
      !Number.isFinite(dollars) ||
      dollars > 1000 ||
      dollars < 0
    )
      invalid = true;
    budget = dollars;
    return " ";
  };
  if (/-\s*[$\d]/.test(q)) return null;
  q = q
    .replace(
      new RegExp(
        "(?:(usd|mxn)\\s*|\\$\\s*)(" + amount + ")\\s*(" + currency + ")?\\b",
        "g",
      ),
      (_, before, n, after) => read(n, after || before || ""),
    )
    .replace(
      new RegExp("(" + amount + ")\\s*(" + currency + ")\\b", "g"),
      (_, n, code) => read(n, code),
    )
    .replace(
      /(\d+)\s+(personas?|people|hires?|empleados?|employees?)\b/g,
      (_, n) => {
        target = Number(n);
        return " ";
      },
    );
  q = q.replace(/\b(\d+)\s+(?:de\s+)?/g, (match, n, pos, str) => {
    const tail = str.slice(pos + match.length);
    const role = names.find(
      ([name]) =>
        tail.startsWith(name) && !/[a-z0-9]/.test(tail[name.length] || ""),
    );
    if (!role) return match;
    requested = true;
    counts[role[1]] += Number(n);
    return " ";
  });
  q = q.replace(
    new RegExp(
      "(?:con|with|presupuesto de|budget of|budget|presupuesto)\\s+(" +
        amount +
        ")(?=\\s*(?:[?!.]|al mes|mensuales|monthly|per month|$))",
      "g",
    ),
    (_, n) => read(n, ""),
  );
  if (
    /\d/.test(q) ||
    invalid ||
    target > 50 ||
    counts.some((n) => n > 50) ||
    (target && requested)
  )
    return null;
  if (
    /sin (?:gastar|comprar|presupuesto)|without (?:spending|buying)|no budget/.test(
      q,
    )
  )
    budget = 0;
  const review = /sin recuperar|without reclaim/.test(q)
    ? false
    : /recuper|reclaim/.test(q)
      ? true
      : args.review;
  return {
    scenario: {
      ...args,
      review,
      min: requested ? counts : args.min,
      budget: budget ?? args.budget,
    },
    target,
  };
}

export function hiring(question, ctx) {
  const { t, roles, cash } = ctx,
    parsed = parseHiring(question, ctx);
  if (!parsed)
    return [
      t("Revisa las cantidades", "Check the quantities"),
      [
        t(
          "Usa cifras antes de cada perfil y hasta 1,000 USD. Ejemplo: 5 desarrolladores y 2 diseñadores con 100 USD.",
          "Use digits before each role and up to USD 1,000. Example: 5 developers and 2 designers with USD 100.",
        ),
      ],
    ];
  const { scenario, target } = parsed;
  const { best, curve, estimated } = solve(scenario);
  const feasible = !!best && best.n >= target;
  const plan = feasible ? best : curve.find((x) => x.n >= target);
  const lines = [
    t("Presupuesto mensual", "Monthly budget") +
      " · " +
      cash(scenario.budget) +
      " · " +
      (scenario.review
        ? t("con recuperación simulada", "with simulated recovery")
        : t("sin recuperación", "without recovery")),
  ];
  const mix = (values) =>
    roles
      .map((name, i) => (values[i] ? name + " " + values[i] : ""))
      .filter(Boolean)
      .join(" · ");
  if (mix(scenario.min))
    lines.push(t("Mínimos", "Minimums") + " · " + mix(scenario.min));
  if (plan) {
    if (mix(plan.roles))
      lines.push(t("Distribución", "Team") + " · " + mix(plan.roles));
    lines.push(
      t("Compra mensual", "Monthly purchase") +
        " · " +
        cash(plan.cost) +
        " · " +
        (feasible ? t("Disponible", "Remaining") : t("Faltan", "Shortfall")) +
        " " +
        cash(Math.abs(scenario.budget - plan.cost)),
    );
  } else
    lines.push(
      t(
        "Revisa los perfiles sin aplicaciones y el límite de 50 personas.",
        "Check roles without apps and the 50-person limit.",
      ),
    );
  if (estimated)
    lines.push(
      t(
        "Capacidad estimada. Puede existir otra combinación.",
        "Estimated capacity. Another mix may exist.",
      ),
    );
  return [
    feasible
      ? plan.n + t(" incorporaciones posibles", " possible hires")
      : t("No encontré un plan viable", "No feasible plan found"),
    lines,
    4,
    scenario,
  ];
}
