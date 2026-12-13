import Papa from "papaparse";
import { headers, join } from "./join.mjs";
import { totals } from "./engine.mjs";
import { findings } from "./analysis.mjs";

// Los tres casos recorren la misma importación que los CSV del usuario.
export const sizes = [1, 20, 200];
export function example(size, en = false) {
  if (!sizes.includes(size)) throw Error("size");
  const [staff, subscriptions, usage] = headers[Number(en)];
  const workers = Array.from({ length: size }, (_, i) => [
    "E" + (i + 1),
    i === 0 && size > 1 ? (en ? "former" : "baja") : en ? "active" : "activo",
  ]);
  const apps =
    size === 1
      ? [
          ["Notion", 1, 10],
          ["Figma", 1, 16],
          ["Adobe", 1, 24],
        ]
      : [
          ["Slack", size, 8],
          ["Notion", size, 10],
          ["Jira", size, 10],
        ];
  const events = workers.flatMap(([id], i) =>
    apps.map(([name], j) => [
      id,
      name,
      j === 2 && (size === 1 || i % 10 === 1) ? 100 : 4,
    ]),
  );
  const files = [
    [staff, ...workers],
    [subscriptions, ...apps],
    [usage, ...events],
  ];
  const info = join(files.map((rows) => Papa.unparse(rows)));
  const issues = findings(info.rows, info);
  return {
    files,
    info,
    monthly: totals(info.rows).monthly,
    count: issues.reduce((s, x) => s + x.count, 0),
    value: issues.reduce((s, x) => s + x.value, 0),
  };
}
