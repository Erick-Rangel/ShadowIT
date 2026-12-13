import { useState } from "react";
import { ArrowRight, Download, SearchCheck } from "lucide-react";
import { findings } from "../../shared/analysis.mjs";
import { save } from "../csv";
export default function Findings({
  t,
  rows,
  info,
  tour,
  nav,
  setSelected,
  money,
  convert,
  unit,
}) {
  const [filter, setFilter] = useState("all");
  const all = findings(rows, info);
  const partial = !info || all.some((x) => x.reason === "unknown");
  const names = {
    all: t("Todas", "All"),
    former: t("Bajas", "Departures"),
    idle: t("Sin uso ≥ 90 días", "Idle ≥ 90 days"),
    unknown: t("Sin desglose", "Unclassified"),
  };
  const tips = {
    former: t(
      "Confirmar la baja antes de liberar",
      "Confirm departure before release",
    ),
    idle: t("Consultar si aún se necesita", "Confirm continued need"),
    unknown: t("Verificar las asignaciones", "Check assignments"),
  };
  const shown = all.filter((x) => filter === "all" || x.reason === filter);
  const cols = [
    t("Aplicación", "Application"),
    t("Motivo", "Reason"),
    t("Licencias", "Seats"),
    t("Valor mensual", "Monthly value") + " (" + unit + ")",
    t("Acción propuesta", "Suggested action"),
  ];
  return (
    <>
      <div className="insights">
        <div className="spot">
          <small>
            <SearchCheck size={19} />
            {t("Valor mensual por revisar", "Monthly value under review")}
          </small>
          <strong>{money(shown.reduce((sum, r) => sum + r.value, 0))}</strong>
          <p>
            {shown.reduce((sum, r) => sum + r.count, 0)}{" "}
            {t("licencias por confirmar", "seats to confirm")}
          </p>
        </div>
        <div className="panel note">
          <h2>
            {t(
              "¿Qué cambia al recuperar licencias?",
              "What changes if you reclaim seats?",
            )}
          </h2>
          <p>
            {t(
              "El valor indicado usa los precios del inventario. Reasignar una licencia puede evitar una compra futura, pero no reduce por sí solo la factura actual.",
              "Values use inventory prices. Reassigning a seat may avoid a future purchase without reducing the current bill.",
            )}
          </p>
          <button onClick={() => nav(4)}>
            {tour
              ? t("Simular recuperación", "Simulate recovery")
              : t("Comparar escenarios", "Compare scenarios")}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      <section className="panel table cases">
        <div className="line">
          <h2>{t("Revisión por aplicación", "Review by application")}</h2>
          <button
            disabled={!shown.length}
            onClick={() =>
              save(
                [
                  cols,
                  ...shown.map((x) => [
                    x.app,
                    names[x.reason],
                    x.count,
                    convert(x.value),
                    tips[x.reason],
                  ]),
                ],
                "ShadowIT-" + t("hallazgos", "findings"),
              )
            }
          >
            <Download size={16} />
            CSV
          </button>
        </div>
        <div className="filters">
          {(info
            ? ["all", "former", "idle", ...(partial ? ["unknown"] : [])]
            : ["all", "unknown"]
          ).map((key) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {names[key]}
            </button>
          ))}
        </div>
        {!shown.length ? (
          <p>
            {t(
              "Sin licencias pendientes en esta selección.",
              "No seats to review in this selection.",
            )}
          </p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {cols.map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((x) => (
                  <tr key={x.app + x.reason}>
                    <td>
                      <button
                        onClick={() => {
                          setSelected(x.i);
                          nav(2);
                        }}
                      >
                        <i className={"logo c" + x.i}>{x.app[0]}</i>
                        {x.app}
                        <ArrowRight size={14} />
                      </button>
                    </td>
                    <td>{names[x.reason]}</td>
                    <td>{x.count}</td>
                    <td>
                      <b>{money(x.value)}</b>
                    </td>
                    <td>{tips[x.reason]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p>
          {info
            ? t(
                "Abre una aplicación para consultar las filas de origen. Las bajas tienen prioridad sobre la inactividad para evitar duplicados.",
                "Open an app to see source rows. Departures take precedence over inactivity to prevent duplicates.",
              )
            : t(
                "Cruza los tres archivos para identificar la causa de cada caso.",
                "Match the three files to identify each cause.",
              )}
        </p>
      </section>
    </>
  );
}
