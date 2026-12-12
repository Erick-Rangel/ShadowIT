import Profiles from "../components/Profiles";
import Catalog from "../components/Catalog";
import { useRef } from "react";
import { nameOf, maskOf } from "../../shared/engine.mjs";
import { Info } from "lucide-react";
export default function Inventory({
  pricing,
  profileProps,
  t,
  tab,
  popup,
  b,
  shownCols,
  plan,
  rows,
  data,
  money,
  roles,
  setRows,
  setInfo,
  setSelected,
}) {
  const editor = useRef();
  const apps = rows.map(nameOf);
  return (
    <>
      {!!tab && (
        <Catalog
          {...{ rows, roles, setRows, setInfo, setSelected, editor, money, t }}
        />
      )}
      {!!tab && pricing}{" "}
      {!!tab && <Profiles {...profileProps} {...{ roles, rows, t }} />}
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
                  {tab === 1 && (
                    <>
                      <th>{t("Total mensual", "Monthly total")}</th>
                      <th>{t("Perfiles", "Roles")}</th>
                      <th />
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {apps.map((a, i) => (
                  <tr key={a}>
                    <td>
                      <i className={"logo c" + i}>{a[0]}</i>
                      {a}
                    </td>
                    {(tab ? rows[i].slice(0, 4) : data[i].slice(1)).map(
                      (n, j) => (
                        <td key={j}>
                          {j === (tab ? 3 : 4) ? (
                            money(n)
                          ) : !tab && j === 2 ? (
                            <span className="green">{n}</span>
                          ) : (
                            n
                          )}
                        </td>
                      ),
                    )}
                    {tab === 1 && (
                      <>
                        <td>{money(rows[i][0] * rows[i][3])}</td>
                        <td>
                          {roles
                            .filter((_, k) => maskOf(rows[i], i) & (1 << k))
                            .join(", ") || t("Solo gasto", "Spend only")}
                        </td>
                        <td>
                          <button
                            className="editApp"
                            onClick={() => editor.current(i)}
                          >
                            {t("Editar", "Edit")}
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
