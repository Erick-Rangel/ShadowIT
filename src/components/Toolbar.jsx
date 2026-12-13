import { useState } from "react";
import { FileText } from "lucide-react";
import { nameOf, maskOf, demo } from "../../shared/engine.mjs";
import { save } from "../csv.js";
import { Database, Download, Upload } from "lucide-react";
export default function Toolbar({
  tour,
  estimated,
  scenarios,
  report,
  t,
  rows,
  unit,
  tab,
  labels,
  popup,
  b,
  shownCols,
  convert,
  plan,
  data,
  budget,
  review,
  profiles,
  roles,
  mx,
  rate,
  fx,
  setFx,
}) {
  const [busy, setBusy] = useState(false);
  async function pdf() {
    setBusy(true);
    try {
      const { downloadReport } = await import("../report.js");
      await downloadReport(report);
    } catch (e) {
      console.error(e);
      alert(t("No se pudo generar el informe.", "Could not generate report."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {" "}
      <div className="title">
        <div>
          <div className="titleMeta">
            <small>
              <Database size={14} />
              {rows === demo
                ? t("Datos de prueba", "Sample data")
                : t("Datos importados", "Imported data")}{" "}
              · {unit}
            </small>
            {tour}
          </div>
          <h1>
            {tab >= 2
              ? labels[tab]
              : tab
                ? t("Inventario de licencias", "License inventory")
                : t("Simulador de capacidad", "Capacity simulator")}
          </h1>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => popup("csv")}>
            <Upload />
            {t("Importar CSV", "Import CSV")}
          </button>
          {scenarios}
          <button className="btn pdf" disabled={busy} onClick={pdf}>
            <FileText />
            {busy ? "…" : t("Informe PDF", "PDF report")}
          </button>
          {tab < 3 && (
            <button
              className="btn dark"
              disabled={tab !== 1 && !b}
              onClick={() =>
                tab === 1
                  ? save(
                      [
                        [
                          ...shownCols,
                          ...roles.slice(0, 3),
                          ...profiles.map((pair) => pair.join(" | ")),
                        ],
                        ...rows.map((r, i) => [
                          nameOf(r, i),
                          ...r.slice(0, 3),
                          convert(r[3]),
                          ...roles.map((_, k) =>
                            Number(!!(maskOf(r, i) & (1 << k))),
                          ),
                        ]),
                      ],
                      "ShadowIT",
                    )
                  : save(
                      [
                        plan,
                        ...data.map((r) => [
                          ...r.slice(0, -1),
                          convert(r.at(-1)),
                        ]),
                        [],
                        [
                          t(
                            "Presupuesto mensual (USD)",
                            "Monthly budget (USD)",
                          ).replace("USD", unit),
                          convert(budget),
                        ],
                        [
                          t("Incluir pendientes", "Include pending"),
                          review ? t("Sí", "Yes") : t("No", "No"),
                        ],
                        ...roles.map((x, i) => [x, b.roles[i]]),
                        ...(estimated
                          ? [[t("Capacidad estimada", "Estimated capacity")]]
                          : []),
                        ...(mx ? [["1 USD / MXN", rate]] : []),
                      ],
                      "ShadowIT",
                    )
              }
            >
              <Download />
              {tab === 1
                ? t("Exportar CSV", "Export CSV")
                : t("Descargar plan", "Download plan")}
            </button>
          )}
        </div>
      </div>
      {mx && (
        <div className="fx">
          <label>
            1 USD ={" "}
            <input
              aria-label={t("Tipo de cambio", "Exchange rate")}
              type="number"
              min="0.0001"
              step="0.0001"
              max="1000"
              value={fx}
              onChange={(e) => setFx(e.target.value)}
              onBlur={() => setFx(String(rate))}
            />{" "}
            MXN
          </label>
          <span>
            {t(
              "Tipo de cambio manual. Ejemplo inicial de 18 MXN, sin cotización en vivo.",
              "Manual exchange rate. Initial example of 18 MXN, no live quotes.",
            )}
          </span>
        </div>
      )}{" "}
    </>
  );
}
