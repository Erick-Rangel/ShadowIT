import { useState } from "react";
import { Pause, Play, ArrowRight } from "lucide-react";
import { nameOf, maskOf } from "../../shared/engine.mjs";

export function ShadowMap({
  selected,
  t,
  rows,
  info,
  roles,
  b,
  free,
  money,
  review,
  setReview,
  tour,
  nav,
}) {
  const apps = rows.map(nameOf);
  const links = rows.map((r, i) =>
    roles.map((_, k) => k).filter((k) => maskOf(r, i) & (1 << k)),
  );
  const [idx, setIndex] = useState(Math.min(selected, rows.length - 1)),
    [paused, setPaused] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const detail = info?.details[idx],
    n = rows[idx],
    need = b?.need[idx] || 0;
  const labels = [
    t("Contratadas", "Purchased"),
    t("Asignadas", "Assigned"),
    t("Por revisar", "To review"),
    t("Disponibles", "Available"),
  ];
  return (
    <>
      <div className="mapgrid">
        <section className={"flow " + (paused ? "paused" : "")}>
          <div className="line">
            <h2>{t("Licencias por perfil", "Seats by role")}</h2>
            <button onClick={() => setPaused(!paused)}>
              {paused ? <Play size={15} /> : <Pause size={15} />}
              {paused ? t("Reanudar", "Resume") : t("Pausar", "Pause")}
            </button>
          </div>
          <div
            className="canvas"
            style={{
              height: Math.max(360, roles.length * 86, rows.length * 52),
            }}
          >
            <svg
              viewBox="0 0 300 360"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {links.flatMap((rs, i) =>
                rs.map((r) => {
                  const y = ((i + 0.5) * 360) / rows.length,
                    z = ((r + 0.5) * 360) / roles.length;
                  const path =
                    "M0 " + y + " C130 " + y + " 170 " + z + " 300 " + z;
                  return (
                    <g
                      key={i + "-" + r}
                      opacity={!b?.roles[r] ? 0.08 : idx === i ? 1 : 0.34}
                    >
                      <path
                        d={path}
                        stroke={idx === i ? "#bdf783" : "#75b7ab"}
                        strokeWidth={idx === i ? 3 : 1.5}
                      />
                      {!!b?.roles[r] && (
                        <path
                          className="run"
                          d={path}
                          stroke="#fff"
                          strokeWidth="3"
                        />
                      )}
                    </g>
                  );
                }),
              )}
            </svg>
            <div className="sources">
              {apps.map((a, i) => (
                <button
                  key={a}
                  aria-pressed={idx === i}
                  onClick={() => setIndex(i)}
                >
                  <i className={"logo c" + i}>{a[0]}</i>
                  <span title={a}>{a}</span>
                  <b>{b?.need[i] ?? "—"}</b>
                </button>
              ))}
            </div>
            <div className="targets">
              {roles.map((r, i) => (
                <div key={r} className={links[idx].includes(i) ? "lit" : ""}>
                  <strong>{b?.roles[i] ?? "—"}</strong>
                  {r}
                </div>
              ))}
            </div>
          </div>
          <p>
            {b
              ? t(
                  "Selecciona una aplicación para ver qué perfiles necesitan sus licencias.",
                  "Select an app to see which roles need its seats.",
                )
              : t(
                  "Sin plan viable. Ajusta las condiciones del simulador.",
                  "No feasible plan. Adjust simulator constraints.",
                )}
          </p>
        </section>
        <aside className="panel inspect">
          <h2>
            <i className={"logo c" + idx}>{apps[idx][0]}</i>
            {apps[idx]}
          </h2>
          {labels.map((x, i) => (
            <p key={x}>
              {x}
              <b>{[...n.slice(0, 3), free[idx]][i]}</b>
            </p>
          ))}
          <label className="toggle">
            <input
              type="checkbox"
              checked={review}
              onChange={(e) => setReview(e.target.checked)}
            />
            {t(
              "Simular recuperación de pendientes",
              "Simulate reclaiming pending seats",
            )}
          </label>
          <hr />
          {b && (
            <>
              <p>
                {t("Licencias reutilizadas", "Reused seats")}
                <b>{Math.min(need, free[idx])}</b>
              </p>
              <p>
                {t("Licencias por comprar", "New seats needed")}
                <b>{Math.max(0, need - free[idx])}</b>
              </p>
              <p>
                {t("Compra mensual", "Monthly purchase")}
                <b>{money(n[3] * Math.max(0, need - free[idx]))}</b>
              </p>
            </>
          )}
          <button className="btn dark" onClick={() => nav(0)}>
            {tour
              ? t("Simular recuperación", "Simulate recovery")
              : t("Ajustar presupuesto", "Adjust budget")}
            <ArrowRight />
          </button>
        </aside>
      </div>
      <section className="panel table evidence">
        <h2>
          {t("Origen de las asignaciones", "Assignment sources")} · {apps[idx]}
        </h2>
        {detail ? (
          <>
            <p>
              {t("Suscripciones, fila ", "Subscriptions, row ")}
              {detail.sub} · {info.staff} {t("empleados", "employees")} ·{" "}
              {info.count} {t("asignaciones totales", "total assignments")}
            </p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      t("Empleado", "Employee"),
                      t("Días sin uso", "Days unused"),
                      t("Estado", "Status"),
                      t("Fila de empleados", "Employee row"),
                      t("Fila de uso", "Usage row"),
                    ].map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.entries.map((e) => (
                    <tr key={e.id}>
                      <td>{e.id}</td>
                      <td>{e.days}</td>
                      <td>
                        {e.former
                          ? t("Baja", "Former employee")
                          : e.reason
                            ? t("Sin actividad", "Inactive")
                            : t("En uso", "In use")}
                      </td>
                      <td>{e.hr}</td>
                      <td>{e.usage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>
            {t(
              "El inventario consolidado no contiene registros individuales. Cruza los tres CSV para verlos.",
              "The consolidated inventory has no individual records. Match the three CSVs to see them.",
            )}
          </p>
        )}
      </section>
    </>
  );
}
