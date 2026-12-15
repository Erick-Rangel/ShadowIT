import test from "node:test";
import assert from "node:assert/strict";
import { parseFix } from "../server/fix.mjs";
const head = "<tr><td>Fecha</td><td>FIX</td><td>DOF</td></tr>";
const row = (d, v) =>
  "<tr><td>" + d + "</td><td>" + v + "</td><td>18.3333</td></tr>";
test("Usa el FIX más reciente y omite los días sin publicación", () => {
  assert.deepEqual(
    parseFix(
      head +
        row("12/12/2025", "N/E") +
        row("10/12/2025", "18.1111") +
        row("11/12/2025", "18.2222"),
    ),
    { date: "2025-12-11", rate: 18.2222 },
  );
});
test("No sustituye FIX por DOF ni acepta fechas imposibles", () => {
  assert.throws(() =>
    parseFix(head + row("31/02/2025", "18.1234") + row("01/03/2025", "N/E")),
  );
});
