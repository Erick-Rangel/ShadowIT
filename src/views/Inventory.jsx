import { apps } from "../../shared/engine.mjs";
import { Info } from "lucide-react";
export default function Inventory({
  t,
  tab,
  popup,
  b,
  shownCols,
  plan,
  rows,
  data,
  money,
}) {
  return (
    <section className="panel table">
      <div className="line">
        <h2>
          {tab
            ? t("Licencias por aplicación", "Licenses by application")
            : t("Plan de asignación", "Allocation plan")}
        </h2>
        <button onClick={() => popup("info")}>
          {t("Ver reglas", "View rules")}
          <Info size={15} />
        </button>
      </div>
      {tab === 1 && (
        <p>
          {t(
            "Las licencias por revisar están asignadas. Solo se liberan en la simulación si activas su recuperación.",
            "Pending seats are assigned. The simulation only frees them if you enable recovery.",
          )}
        </p>
      )}
      {!tab && !b ? (
        <p>
          {t(
            "Sin plan viable. Ajusta las condiciones.",
            "No feasible plan. Adjust constraints.",
          )}
        </p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {(tab ? shownCols : plan).map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apps.map((a, i) => (
                <tr key={a}>
                  <td>
                    <i className={"logo c" + i}>{a[0]}</i>
                    {a}
                  </td>
                  {(tab ? rows[i] : data[i].slice(1)).map((n, j) => (
                    <td key={j}>
                      {j === (tab ? 3 : 4) ? (
                        money(n)
                      ) : !tab && j === 2 ? (
                        <span className="green">{n}</span>
                      ) : (
                        n
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
