import { useState } from "react";
import { recovery } from "../../shared/recovery.mjs";
import { save } from "../csv";
import { Download } from "lucide-react";
import "../styles/recovery.css";

export default function Recovery({ tour, alt, t, money, unit, convert }) {
  const [selected, setSelected] = useState(null);
  const result = recovery(alt, selected);
  if (!result?.details.length) return null;
  const { goal, details, base, now, before, after, estimated } = result;
  const count = details.reduce((s, x) => s + x.count, 0);
  const reset = () => setSelected(alt.rows.map(() => 0));
  const people = t("personas", "people");
  const cost =
    t("Compra mensual para ", "Monthly purchase for ") + goal + " " + people;
  const title = t("Recuperación selectiva", "Selective recovery");
  const columns = [
    t("Aplicación", "App"),
    t("Por revisar", "To review"),
    t("Recuperar", "Reclaim"),
  ];
  function download() {
    save(
      [
        [title, unit],
        [
          tour ? t("Presupuesto", "Budget") : t("Presupuesto de B", "B budget"),
          convert(alt.budget),
        ],
        [t("Capacidad simulada", "Simulated capacity"), now ?? "-"],
        [cost, convert(after)],
        [
          t("Estimación", "Estimate"),
          estimated ? t("Sí", "Yes") : t("No", "No"),
        ],
        columns,
        ...details.map((x) => [x.app, x.available, x.count]),
      ],
      "ShadowIT-" + t("recuperacion", "recovery"),
    );
  }
  return (
    <section className="panel recovery">
      <div className="line">
        <h2>{title}</h2>
        <button className="btn" onClick={download}>
          <Download size={16} />
          CSV
        </button>
      </div>
      <p>
        {tour
          ? t(
              "Mueve los controles para probar otras combinaciones. El inventario original se conserva.",
              "Move the sliders to try other combinations. Your original inventory stays unchanged.",
            )
          : t(
              "Con el presupuesto y los mínimos de B, prueba qué licencias podrías reasignar. Esta prueba no modifica A ni B.",
              "Keep B’s budget and minimums and test which seats you could reuse. This trial leaves A and B unchanged.",
            )}
      </p>
      <div className="recoveryStats" aria-live="polite">
        <div>
          {t("Licencias seleccionadas", "Selected seats")}
          <strong>
            {count} / {details.reduce((s, x) => s + x.available, 0)}
          </strong>
        </div>
        <div>
          {t("Capacidad con ", "Capacity with ") +
            money(alt.budget) +
            " " +
            unit}
          <strong>
            {base ?? "—"} → {now ?? "—"} {people}
          </strong>
        </div>
        <div>
          {cost + " · " + unit}
          <strong>
            {money(before)} → {money(after)}
          </strong>
        </div>
      </div>
      <div className="recoveryGrid">
        {details.map(({ app, i, available, count }) => (
          <label key={i} className={count ? "chosen" : ""}>
            {app}
            <output>
              {count} / {available}
            </output>
            <input
              aria-label={columns[2] + " " + app}
              type="range"
              min="0"
              max={available}
              value={count}
              onChange={(e) => {
                const values = alt.rows.map(() => 0);
                details.forEach((x) => (values[x.i] = x.count));
                values[i] = Number(e.target.value);
                setSelected(values);
              }}
            />
          </label>
        ))}
      </div>
      <div className="recoveryButtons">
        <button className="btn dark" onClick={() => setSelected(null)}>
          {t("Usar sugerencia", "Use suggestion")}
        </button>
        <button className="btn" onClick={reset}>
          {t("Probar sin recuperar", "Try without recovery")}
        </button>
        <small>
          {estimated
            ? t("Capacidad estimada", "Estimated capacity")
            : t(
                "Requiere aprobación antes de reasignar.",
                "Approval required before reassignment.",
              )}
        </small>
      </div>
    </section>
  );
}
