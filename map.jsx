import React, { useState } from "react";
import { Pause, Play, Download, Upload, ArrowRight } from "lucide-react";
import { apps } from "./engine.mjs";
import { samples, join } from "./join.mjs";
import "./map.css";
export function ImportGroup({ t, en, save, finish }) {
  const [files, F] = useState([]),
    [error, E] = useState(null);
  const titles = [
    t("Empleados", "Employees"),
    t("Suscripciones", "Subscriptions"),
    t("Uso", "Usage"),
  ];
  const reasons = {
    header: t(
      "Revisa los encabezados y las comas.",
      "Check headers and commas.",
    ),
    duplicate: t("Registro duplicado.", "Duplicate entry."),
    unknown: t(
      "Empleado o aplicación sin correspondencia.",
      "Unknown employee or application.",
    ),
    excess: t(
      "Hay más asignaciones que licencias.",
      "More assignments than seats.",
    ),
    missing: t(
      "Incluye las seis aplicaciones.",
      "Include all six applications.",
    ),
    value: t("Revisa los valores de esta fila.", "Check row values."),
  };
  async function combine() {
    try {
      finish(join(await Promise.all(files.map((f) => f.text()))));
    } catch (e) {
      E(
        e.index === undefined
          ? t("No se pudo leer el archivo.", "Could not read file.")
          : titles[e.index] +
              " · " +
              t("fila ", "row ") +
              e.line +
              " · " +
              reasons[e.message],
      );
    }
  }
  return (
    <div className="group">
      <p>
        {t(
          "Solo datos ficticios. Usa identificadores anónimos. Cada fila de uso representa una licencia asignada. Incluye todas las asignaciones.",
          "Test data only. Use anonymous IDs. Each usage row represents one assigned seat. Include all assignments.",
        )}
      </p>
      <p>
        {t(
          "Marca para revisión las bajas y las licencias con 90 días o más sin uso. Los identificadores permanecen en tu navegador.",
          "Former staff and seats idle for 90 days or more are flagged for review. IDs stay in your browser.",
        )}
      </p>
      {titles.map((x, i) => (
        <div key={i} className="uploadrow">
          <button
            title={t("Descargar plantilla", "Download template")}
            onClick={() => save(samples(en)[i], x)}
          >
            <Download size={15} />
            {x}
          </button>
          <label>
            <Upload size={14} />
            {files[i]?.name || t("Elegir CSV", "Choose CSV")}
            <input
              type="file"
              accept=".csv"
              aria-label={x}
              onChange={(e) => {
                const f = e.target.files[0],
                  copy = [...files];
                copy[i] = f?.size <= 2000000 ? f : null;
                F(copy);
                E(
                  f?.size > 2000000
                    ? t("Máximo 2 MB por archivo", "Maximum 2 MB per file")
                    : null,
                );
              }}
            />
          </label>
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
      <button
        className="btn dark"
        disabled={files.filter(Boolean).length !== 3}
        onClick={combine}
      >
        {t("Cruzar archivos", "Match files")}
        <ArrowRight />
      </button>
    </div>
  );
}
const links = [[0], [0, 2], [0, 1, 2], [1], [0, 1, 2], [1]];
export function ShadowMap({
  t,
  rows,
  info,
  roles,
  b,
  free,
  money,
  review,
  R,
  nav,
}) {
  const [idx, I] = useState(1),
    [paused, P] = useState(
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
            <button onClick={() => P(!paused)}>
              {paused ? <Play size={15} /> : <Pause size={15} />}
              {paused ? t("Reanudar", "Resume") : t("Pausar", "Pause")}
            </button>
          </div>
          <div className="canvas">
            <svg
              viewBox="0 0 300 360"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {links.flatMap((rs, i) =>
                rs.map((r) => {
                  const y = 30 + i * 60,
                    z = 60 + r * 120;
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
                <button key={a} aria-pressed={idx === i} onClick={() => I(i)}>
                  <i className={"logo c" + i}>{a[0]}</i>
                  {a}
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
              onChange={(e) => R(e.target.checked)}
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
            {t("Ajustar presupuesto", "Adjust budget")}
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
