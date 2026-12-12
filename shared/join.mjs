import Papa from "papaparse";
import { apps, demo, defaultMask, validName, priceOK } from "./engine.mjs";
export const headers = [
  [
    ["Empleado", "Estado"],
    ["Aplicación", "Contratadas", "Precio mensual (USD)"],
    ["Empleado", "Aplicación", "Días sin uso"],
  ],
  [
    ["Employee", "Status"],
    ["Application", "Purchased", "Monthly price (USD)"],
    ["Employee", "Application", "Days unused"],
  ],
];
export function samples(en) {
  const h = headers[+en],
    id = (i) => "E" + String(i + 1).padStart(3, "0");
  return [
    [
      h[0],
      ...Array.from({ length: 80 }, (_, i) => [
        id(i),
        i === 0 ? (en ? "former" : "baja") : en ? "active" : "activo",
      ]),
    ],
    [h[1], ...demo.map(([q, , , price], i) => [apps[i], q, price])],
    [
      h[2],
      ...demo.flatMap(([, n, r], i) =>
        Array.from({ length: n }, (_, j) => [
          id(j),
          apps[i],
          j < r ? 124 + j : 1 + ((j * 3 + i) % 70),
        ]),
      ),
    ],
  ];
}
export function join(texts) {
  function fail(index, line, code) {
    throw Object.assign(Error(code), { index, line });
  }
  const [hr, subs, usage] = texts.map((text, i) => {
    const { data, errors } = Papa.parse(text, {
      skipEmptyLines: "greedy",
      delimiter: ",",
    });
    if (
      errors.length ||
      !headers.some(
        (lang) => JSON.stringify(lang[i]) === JSON.stringify(data[0]),
      )
    )
      fail(i, 1, "header");
    const lines = data.slice(1);
    lines.forEach((r, j) => {
      if (r.length !== data[0].length || r.some((v) => !v.trim()))
        fail(i, j + 2, "value");
    });
    return lines.map((r) => r.map((v) => v.trim()));
  });
  const names = subs.map((r) => r[0]);
  const staff = new Map(),
    contracts = new Map(),
    seats = names.map(() => new Map());
  const valid = (n) => /^\d+$/.test(n) && Number(n) <= 100000;
  hr.forEach(([id, status], i) => {
    if (staff.has(id)) fail(0, i + 2, "duplicate");
    if (
      !/^[\w-]{1,48}$/.test(id) ||
      !["active", "activo", "baja", "former"].includes(status)
    )
      fail(0, i + 2, "value");
    staff.set(id, { former: ["baja", "former"].includes(status), hr: i + 2 });
  });
  subs.forEach(([app, n, price], i) => {
    if (contracts.has(app)) fail(1, i + 2, "duplicate");
    if (!validName(app) || !valid(n) || !priceOK(Number(price)))
      fail(1, i + 2, "value");
    contracts.set(app, { n: +n, price: +price, sub: i + 2 });
  });
  if (
    !contracts.size ||
    contracts.size > 50 ||
    new Set(names.map((x) => x.toLowerCase())).size !== names.length
  )
    fail(1, 1, "missing");
  usage.forEach(([id, app, days], i) => {
    const idx = names.indexOf(app);
    if (idx < 0 || !staff.has(id)) fail(2, i + 2, "unknown");
    if (seats[idx].has(id)) fail(2, i + 2, "duplicate");
    if (!valid(days)) fail(2, i + 2, "value");
    const person = staff.get(id);
    seats[idx].set(id, {
      id,
      days: +days,
      ...person,
      usage: i + 2,
      reason: person.former ? "former" : +days >= 90 ? "idle" : null,
    });
    if (seats[idx].size > contracts.get(app).n) fail(2, i + 2, "excess");
  });
  return {
    staff: staff.size,
    count: usage.length,
    rows: names.map((a, i) => [
      contracts.get(a).n,
      seats[i].size,
      [...seats[i].values()].filter((x) => x.reason).length,
      contracts.get(a).price,
      ...(a === apps[i] ? [] : [a, defaultMask(a)]),
    ]),
    details: names.map((a, i) => ({
      sub: contracts.get(a).sub,
      entries: [...seats[i].values()].sort((a, b) => b.days - a.days),
    })),
  };
}
export const sampleJoin = join(
  samples(false).map((rows) => Papa.unparse(rows)),
);
