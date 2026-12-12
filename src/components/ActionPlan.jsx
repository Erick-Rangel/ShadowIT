import { useState } from "react";
import { Download } from "lucide-react";
import { summary, stages } from "../../shared/actions.mjs";
import { save } from "../csv";

function Task({ task, t, unit, money, convert, rate, update }) {
  const [editing, edit] = useState(false),
    [error, fail] = useState(false);
  const {
    app,
    status,
    actual,
    potential,
    pending,
    kept,
    release,
    discount,
    spend,
  } = task;
  function submit(e) {
    e.preventDefault();
    const value = Number(new FormData(e.currentTarget).get("actual"));
    const amount = Math.round((value * 100) / (unit === "USD" ? 1 : rate));
    if (
      !Number.isSafeInteger(amount) ||
      amount < 0 ||
      amount > spend ||
      value > convert(spend / 100)
    )
      return fail(true);
    update(2, amount);
    edit(false);
  }
  return (
    <article>
      <div>
        <h3>
          {app}
          <span className={"phase s" + status}>{stages(t)[status]}</span>
        </h3>
        {!!release && (
          <p>
            {t(
              "Revisar licencias antes de retirarlas",
              "Review seats before removal",
            )}{" "}
            · {pending} · {money(release / 100)}
          </p>
        )}
        {!!discount && (
          <p>
            {t(
              "Negociar el precio de las restantes",
              "Negotiate the price of remaining seats",
            )}{" "}
            · {kept} · {money(discount / 100)}
          </p>
        )}
      </div>
      <div>
        <small>
          {status === 2
            ? t("Confirmado", "Confirmed")
            : t("Potencial", "Potential")}
        </small>
        <b>{money((status === 2 ? actual : potential) / 100)}</b>
      </div>
      <div className="taskButtons">
        {!status ? (
          <button className="btn" onClick={() => update(1, 0)}>
            {t("Aprobar", "Approve")}
          </button>
        ) : (
          <>
            <button
              className="btn"
              onClick={() => {
                edit(true);
                fail(false);
              }}
            >
              {status === 1
                ? t("Registrar ahorro", "Record savings")
                : t("Editar ahorro", "Edit savings")}
            </button>
            <button
              onClick={() => {
                if (
                  status !== 2 ||
                  window.confirm(
                    t(
                      "¿Borrar el importe confirmado y reabrir?",
                      "Clear confirmed amount and reopen?",
                    ),
                  )
                ) {
                  edit(false);
                  update(0, 0);
                }
              }}
            >
              {t("Reabrir", "Reopen")}
            </button>
          </>
        )}
      </div>
      {editing && (
        <form key={unit + rate} onSubmit={submit}>
          <label>
            {t(
              "Reducción mensual comprobada en la factura",
              "Monthly reduction verified on the bill",
            )}{" "}
            ({unit}){" "}
            <input
              type="number"
              min="0"
              step="0.01"
              name="actual"
              required
              defaultValue={status === 2 ? convert(actual / 100) : ""}
            />
          </label>
          <button type="submit" className="btn dark">
            {t("Confirmar", "Confirm")}
          </button>
          <button type="button" onClick={() => edit(false)}>
            {t("Cancelar", "Cancel")}
          </button>
          {error && (
            <p role="alert">
              {t("Máximo mensual", "Monthly limit")} · {money(spend / 100)}
            </p>
          )}
        </form>
      )}
    </article>
  );
}
export default function ActionPlan(props) {
  const { tasks, setProgress, t, unit, money, convert } = props;
  const titles = [
    t("Pendiente de revisión", "Pending review"),
    t("Potencial aprobado", "Approved potential"),
    t("Ahorro confirmado", "Confirmed savings"),
  ];
  function download() {
    save(
      [
        [
          t("Aplicación", "App"),
          t("Estado", "Status"),
          t("Potencial mensual", "Monthly potential"),
          t("Confirmado mensual", "Confirmed monthly"),
          t("Moneda", "Currency"),
        ],
        ...tasks.map((x) => [
          x.app,
          stages(t)[x.status],
          convert(x.potential / 100),
          x.status === 2 ? convert(x.actual / 100) : "",
          unit,
        ]),
      ],
      "ShadowIT-" + t("acciones", "actions"),
    );
  }
  return (
    <section className="panel workplan">
      <div className="line">
        <h2>
          {t("Plan de acciones", "Action plan")} · {unit}
        </h2>
        <button disabled={!tasks.length} className="btn" onClick={download}>
          <Download size={15} />
          CSV
        </button>
      </div>
      <div className="taskTotals">
        {summary(tasks).map((v, i) => (
          <div key={i}>
            {titles[i]}
            <strong>{money(v / 100)}</strong>
          </div>
        ))}
      </div>
      <p>
        {t(
          "Importes mensuales. Simulamos retirar las licencias por revisar y renegociar solo las restantes. Registra cero si reutilizaste licencias sin reducir la factura. Guarda el avance en Escenarios. Cambiar el contrato o su referencia reinicia esa acción.",
          "Monthly amounts. We model removing flagged seats and renegotiating only the remaining ones. Enter zero if reuse left the bill unchanged. Save progress in Scenarios. Changing the contract or its reference resets that action.",
        )}
      </p>
      {!tasks.length && (
        <p>
          {t(
            "Sin oportunidades detectadas. Revisa los planes en Inventario.",
            "No opportunities found. Review plans in Inventory.",
          )}
        </p>
      )}
      {tasks.map((task) => (
        <Task
          key={task.i}
          {...props}
          task={task}
          update={(status, amount) =>
            setProgress((old) => [
              ...old.filter((x) => x[0] !== task.i),
              ...(status ? [[task.i, status, amount]] : []),
            ])
          }
        />
      ))}
    </section>
  );
}
