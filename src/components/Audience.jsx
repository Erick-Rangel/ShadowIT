import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { example, sizes } from "../../shared/examples.mjs";
import { save } from "../csv";
export default function Audience({ t, en, money, unit }) {
  const [size, setSize] = useState(1);
  const { info, files, monthly, count, value } = useMemo(
    () => example(size, en),
    [size, en],
  );
  const labels = [
    t("Independiente", "Freelancer"),
    t("Empresa pequeña", "Small business"),
    t("Empresa mediana", "Medium business"),
  ];
  return (
    <section className="audience panel">
      <div className="caseButtons">
        {sizes.map((n, i) => (
          <button
            className="btn"
            key={n}
            aria-pressed={size === n}
            onClick={() => setSize(n)}
          >
            {labels[i]} · {n}
          </button>
        ))}
      </div>
      <div className="caseStats" aria-live="polite">
        {[
          [t("Asignaciones", "Assignments"), info.count],
          [t("Gasto mensual", "Monthly spend"), money(monthly)],
          [t("Licencias por revisar", "Seats to review"), count],
          [
            t("Valor mensual por revisar", "Monthly value to review"),
            money(value),
          ],
        ].map(([title, v]) => (
          <div key={title}>
            {title}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <p>
        {size === 1
          ? t(
              "Una persona paga tres suscripciones. Adobe lleva 100 días sin uso. Revisa la renovación antes de cancelar.",
              "One person pays for three subscriptions. Adobe has been idle for 100 days. Review the renewal before canceling.",
            )
          : t(
              "Una baja afecta a tres herramientas. Además hay cuentas de Jira con 100 días sin uso. Confirma cada caso antes de reasignar.",
              "One departure affects three tools. Some Jira accounts have also been idle for 100 days. Check each case before reassignment.",
            )}
      </p>
      <p>
        {t("Datos ficticios. Vista en ", "Synthetic data. Display in ")}
        {unit}
        {t(
          ". Descarga los tres CSV en USD para repetir la prueba en Importar CSV.",
          ". Download all three CSV files in USD to repeat the test in Import CSV.",
        )}
      </p>
      <div className="caseButtons">
        {[
          t("Empleados", "Employees"),
          t("Suscripciones", "Subscriptions"),
          t("Uso", "Usage"),
        ].map((label, i) => (
          <button
            className="btn"
            key={i}
            onClick={() => save(files[i], label + "-" + size)}
          >
            <Download />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
