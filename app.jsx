import { ShadowMap, ImportGroup } from "./map.jsx";
import { sampleJoin } from "./join.mjs";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Globe,
  Download,
  Upload,
  ArrowRight,
  Minus,
  Plus,
  RotateCcw,
  CodeXml,
  PenTool,
  BriefcaseBusiness,
  SlidersHorizontal,
  Lightbulb,
  X,
  Database,
  Check,
  Info,
} from "lucide-react";
import Papa from "papaparse";
import { solve, apps, demo } from "./engine.mjs";
import "./style.css";

function Art() {
  return (
    <svg className="art" viewBox="0 0 320 240" aria-hidden="true">
      <defs>
        <linearGradient id="top" x2="1" y2="1">
          <stop stopColor="#e5ff9b" />
          <stop offset="1" stopColor="#92e544" />
        </linearGradient>
        <pattern id="grid" width="52" height="26" patternUnits="userSpaceOnUse">
          <path
            d="M0 0L52 26M0 26L52 0"
            stroke="#cbff91"
            strokeOpacity=".16"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="320" height="240" fill="url(#grid)" opacity=".6" />
      {[2, 1, 0].map((k) => (
        <g
          key={k}
          transform={"translate(0 " + k * 35 + ")"}
          stroke={k ? "#93e78b" : "#deffa1"}
          strokeWidth="1.2"
        >
          <path
            d="M67 78v10q0 4 6 7l81 42q6 3 12 0l81-42q6-3 6-7V78"
            fill={k ? "#244947" : "#6fc735"}
          />
          <path
            d="M74 70L153 30Q160 26 167 30L246 70Q260 77 246 84L167 125Q160 129 153 125L74 84Q60 77 74 70Z"
            fill={k ? "#20413c" : "url(#top)"}
          />
        </g>
      ))}
      <g fill="#203627" transform="translate(160 77) scale(1 .54) rotate(45)">
        <rect x="-31" y="-31" width="26" height="26" rx="5" />
        <rect x="5" y="-31" width="26" height="26" rx="5" />
        <rect x="-31" y="5" width="26" height="26" rx="5" />
        <rect x="5" y="5" width="26" height="26" rx="5" />
      </g>
      {[
        [33, 61],
        [280, 136],
        [95, 201],
        [251, 41],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="#caff6e" />
      ))}
    </svg>
  );
}
function save(rows, name) {
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + Papa.unparse(rows)], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function App() {
  const [en, setEn] = useState(localStorage.lang === "en"),
    [budget, B] = useState(0),
    [min, M] = useState([0, 0, 0]),
    [review, R] = useState(false),
    [rows, D] = useState(demo),
    [tab, T] = useState(0),
    [modal, O] = useState(false),
    [err, E] = useState(false),
    [ok, K] = useState(null);
  const dialog = useRef(),
    file = useRef();
  const t = (a, b) => (en ? b : a);

  const [info, J] = useState(sampleJoin),
    [group, G] = useState(true),
    [mx, setMX] = useState(localStorage.currency === "MXN"),
    [fx, F] = useState(localStorage.fx || "18");
  const rate = Number(fx) > 0 && Number(fx) <= 1000 ? Number(fx) : 18;
  const unit = mx ? "MXN" : "USD";
  useEffect(() => {
    localStorage.currency = unit;
    localStorage.fx = String(rate);
  }, [unit, rate]);
  // Los importes se convierten solo para mostrar y exportar. El optimizador conserva USD.
  const convert = (n) => (mx ? Number((n * rate).toFixed(2)) : n);
  const money = (n) =>
    "$" + convert(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

  const roles = [
    t("Desarrollo", "Development"),
    t("Diseño", "Design"),
    t("Gestión", "Management"),
  ];
  const cols = [
    t("Aplicación", "Application"),
    t("Contratadas", "Purchased"),
    t("Asignadas", "Assigned"),
    t("Por revisar", "To review"),
    t("Precio mensual (USD)", "Monthly price (USD)"),
  ];
  const shownCols = cols.map((c) => c.replace("USD", unit));
  const labels = [
    t("Simulador", "Simulator"),
    t("Inventario", "Inventory"),
    t("Mapa de licencias", "License map"),
  ];
  const args = { rows, budget, review, min },
    key = JSON.stringify(args);
  const { best: b, next, free } = solve(args);
  const need = b?.need || apps.map(() => 0);
  const purchases = need.map((v, i) => Math.max(0, v - free[i]));
  const plan = [
    cols[0],
    t("Disponibles", "Available"),
    t("Necesarias", "Required"),
    t("Reutilizar", "Reuse"),
    t("Comprar", "Buy"),
    t("Costo mensual (USD)", "Monthly cost (USD)").replace("USD", unit),
  ];
  const data = apps.map((a, i) => [
    a,
    free[i],
    need[i],
    need[i] - purchases[i],
    purchases[i],
    purchases[i] * rows[i][3],
  ]);
  const add = next
    ? apps
        .map((a, i) => [a, Math.max(0, next.need[i] - free[i])])
        .filter((x) => x[1])
        .map(([a, n]) => n + " × " + a)
        .join(", ")
    : "";
  useEffect(() => {
    localStorage.lang = document.documentElement.lang = en ? "en" : "es";
  }, [en]);
  useEffect(() => {
    K(null);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: key,
          signal: ctrl.signal,
        });
        const result = await res.json();
        if (!ctrl.signal.aborted)
          K(res.ok && JSON.stringify(result.best) === JSON.stringify(b));
      } catch {
        if (!ctrl.signal.aborted) K(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key]);
  function reset() {
    M([0, 0, 0]);
    R(false);
    B(0);
  }
  async function load(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 20000) throw Error();
      const parsed = Papa.parse(await f.text(), {
        skipEmptyLines: "greedy",
        delimiter: ",",
      });
      if (
        parsed.errors.length ||
        parsed.data.length !== 7 ||
        !["Aplicación", "Application"].includes(parsed.data[0][0]) ||
        parsed.data[0].some(
          (x, i) =>
            ![
              [
                "Aplicación",
                "Contratadas",
                "Asignadas",
                "Por revisar",
                "Precio mensual (USD)",
              ],
              [
                "Application",
                "Purchased",
                "Assigned",
                "To review",
                "Monthly price (USD)",
              ],
            ].some((h) => h[i] === x),
        ) ||
        parsed.data[0].length !== 5
      )
        throw Error();
      const input = apps.map((a) => {
        const r = parsed.data.slice(1).find((r) => r[0] === a);
        if (!r || r.length !== 5 || r.slice(1).some((x) => !/^\d+$/.test(x)))
          throw Error();
        return r.slice(1).map(Number);
      });
      solve({ ...args, rows: input });
      J(null);
      D(input);
      reset();
      dialog.current.close();
      T(1);
    } catch {
      E(true);
    }
  }
  function popup(type) {
    E(false);
    O(type);
    dialog.current.showModal();
  }
  function nav(i) {
    T(i);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <strong className="brand">
            <i>
              <Layers size={22} />
            </i>
            ShadowIT
          </strong>
          <nav>
            {labels.map((x, i) => (
              <button
                key={i}
                className={tab === i ? "active" : ""}
                onClick={() => nav(i)}
              >
                {x}
              </button>
            ))}
          </nav>
          <div className="right">
            <select
              aria-label={t("Moneda", "Currency")}
              value={unit}
              onChange={(e) => setMX(e.target.value === "MXN")}
            >
              <option>USD</option>
              <option>MXN</option>
            </select>
            <Globe size={16} />
            <select
              aria-label={t("Idioma", "Language")}
              value={en ? "en" : "es"}
              onChange={(e) => setEn(e.target.value === "en")}
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <div>
            <small>
              <Database size={14} />
              {rows === demo
                ? t("Datos de prueba", "Sample data")
                : t("Datos importados", "Imported data")}{" "}
              · {unit}
            </small>
            <h1>
              {tab === 2
                ? labels[2]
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
            <button
              className="btn dark"
              disabled={tab !== 1 && !b}
              onClick={() =>
                tab === 1
                  ? save(
                      [
                        shownCols,
                        ...rows.map((r, i) => [
                          apps[i],
                          ...r.slice(0, 3),
                          convert(r[3]),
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
                onChange={(e) => F(e.target.value)}
                onBlur={() => F(String(rate))}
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
        )}
        {tab === 2 && (
          <ShadowMap
            {...{ t, rows, info, roles, b, free, money, review, R, nav }}
          />
        )}
        {!tab && (
          <>
            <div className="layout">
              <section className="hero">
                <Art />
                <div className="summary">
                  <div className="cap">
                    <span />
                    {t("Capacidad adicional", "Additional capacity")}
                  </div>
                  <div className="num">
                    {b?.n ?? "—"} <b>{t("personas", "people")}</b>
                  </div>
                  <div className="money">
                    {t("Compra mensual", "Monthly purchase")}{" "}
                    <strong>{b ? money(b.cost) : "—"}</strong>
                    <span /> {t("Compra evitada", "Avoided purchase")}{" "}
                    <strong>{b ? money(b.gross - b.cost) : "—"}</strong>
                  </div>
                </div>
                <div className="counts">
                  {roles.map((x, i) => {
                    const Icon = [CodeXml, PenTool, BriefcaseBusiness][i];
                    return (
                      <div key={i}>
                        <Icon />
                        <div>
                          <strong>{b?.roles[i] ?? "—"}</strong>
                          {x}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              <section className="panel controls">
                <div className="line">
                  <h2>
                    <SlidersHorizontal />
                    {t("Condiciones", "Constraints")}
                  </h2>
                  <button onClick={reset} title={t("Restablecer", "Reset")}>
                    <RotateCcw size={17} />
                  </button>
                </div>
                <div className="line">
                  <label htmlFor="budget">
                    {t("Presupuesto mensual", "Monthly budget")}
                  </label>
                  <b>{money(budget)}</b>
                </div>
                <input
                  id="budget"
                  type="range"
                  min="0"
                  max="1000"
                  value={budget}
                  onChange={(e) => B(+e.target.value)}
                  style={{ "--pc": budget / 10 + "%" }}
                />
                <div className="line muted">
                  <span>$0</span>
                  <span>{money(1000)}</span>
                </div>
                <div className="line">
                  <strong>{t("Mínimo por perfil", "Minimum by role")}</strong>
                  <button
                    onClick={() => popup("info")}
                    aria-label={t("Reglas", "Rules")}
                  >
                    <Info size={16} />
                  </button>
                </div>
                {roles.map((x, i) => (
                  <div className="line step" key={i}>
                    {x}
                    <div>
                      {[-1, 1].map((v) => (
                        <React.Fragment key={v}>
                          {v === 1 && <b>{min[i]}</b>}
                          <button
                            aria-label={(v === 1 ? "+ " : "− ") + x}
                            disabled={v < 0 ? !min[i] : min[i] === 50}
                            onClick={() =>
                              M(min.map((n, j) => n + (i === j ? v : 0)))
                            }
                          >
                            {v < 0 ? <Minus /> : <Plus />}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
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
              </section>
            </div>
            <section className="hint">
              <Lightbulb />
              <div>
                <strong>
                  {!b
                    ? t(
                        "Los mínimos superan el presupuesto o el límite",
                        "Minimums exceed budget or limit",
                      )
                    : next
                      ? t("Cómo llegar a ", "How to reach ") +
                        next.n +
                        t(" personas", " people")
                      : t("Límite de la simulación", "Simulation limit")}
                </strong>
                <p>
                  {next
                    ? t(
                        "Compra necesaria para ese equipo: ",
                        "Purchases for that team: ",
                      ) +
                      add +
                      " · " +
                      money(next.cost) +
                      t(" al mes en total.", " per month in total.")
                    : t(
                        "Se admiten hasta 50 personas. Revisa los mínimos.",
                        "Up to 50 people. Check minimums.",
                      )}
                </p>
              </div>
              {next && next.cost <= 1000 && (
                <button onClick={() => B(next.cost)}>
                  {t("Probar con ", "Try ") + money(next.cost)}
                  <ArrowRight />
                </button>
              )}
            </section>
          </>
        )}
        {tab !== 2 && (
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
        )}
        <footer>
          <span>
            {ok ? <Check size={15} /> : null}
            {ok === null
              ? t("Calculando…", "Calculating…")
              : ok
                ? t(
                    "Cálculo verificado en el servidor",
                    "Calculation verified by server",
                  )
                : t(
                    "Cálculo local sin verificar",
                    "Unverified local calculation",
                  )}
          </span>
          <button
            onClick={() => {
              D(demo);
              J(sampleJoin);
              reset();
            }}
          >
            {t("Restaurar datos de prueba", "Restore sample data")}
          </button>
        </footer>
      </main>
      <dialog ref={dialog}>
        <div className="line">
          <h2>
            {modal === "csv"
              ? t("Importar inventario", "Import inventory")
              : t("Reglas del simulador", "Simulator rules")}
          </h2>
          <button
            onClick={() => dialog.current.close()}
            aria-label={t("Cerrar", "Close")}
          >
            <X />
          </button>
        </div>
        {modal === "csv" && (
          <div className="tabs">
            <button aria-pressed={group} onClick={() => G(true)}>
              {t("Cruzar tres archivos", "Match three files")}
            </button>
            <button aria-pressed={!group} onClick={() => G(false)}>
              {t("Consolidado", "Consolidated")}
            </button>
          </div>
        )}
        {modal === "csv" && group ? (
          <ImportGroup
            {...{ t, en, save }}
            finish={(result) => {
              D(result.rows);
              J(result);
              reset();
              dialog.current.close();
              nav(2);
            }}
          />
        ) : modal === "csv" ? (
          <>
            <p>
              {t(
                "Importación en USD únicamente. Usa solo datos de prueba. Conserva los encabezados y las seis aplicaciones de la plantilla. Usa números enteros y precios mensuales positivos en USD.",
                "USD imports only. Use test data only. Keep the headers and six apps in the template. Use whole numbers and positive monthly prices in USD.",
              )}
            </p>
            <p>
              {t(
                "Por revisar es un subconjunto de Asignadas. Solo se envían cantidades y precios al servidor para el cálculo.",
                "To review is a subset of Assigned. Only counts and prices are sent to the server for calculation.",
              )}
            </p>
            <button
              className="btn"
              onClick={() =>
                save([cols, ...demo.map((r, i) => [apps[i], ...r])], "ShadowIT")
              }
            >
              <Download />
              {t("Plantilla CSV", "CSV template")}
            </button>
            <input
              hidden
              ref={file}
              type="file"
              accept=".csv"
              onChange={load}
            />
            <button className="btn dark" onClick={() => file.current.click()}>
              <Upload />
              {t("Elegir archivo", "Choose file")}
            </button>
            {err && (
              <p role="alert">
                {t(
                  "Revisa la plantilla, el separador de comas y las cantidades.",
                  "Check template, comma separator and counts.",
                )}
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              {t(
                "Maximizamos las incorporaciones (hasta 50). A igual capacidad, elegimos la compra más barata y luego priorizamos desarrollo y diseño. Se requiere al menos una persona en gestión por cada cinco en desarrollo.",
                "We maximize new hires (up to 50), then minimize purchases and prioritize development, then design. At least one manager is required per five developers.",
              )}
            </p>
            {roles.map((r, i) => (
              <p key={r}>
                <b>{r}</b> ·{" "}
                {
                  [
                    "GitHub, Jira, Slack, Notion",
                    "Figma, Adobe, Slack, Notion",
                    "Jira, Slack, Notion",
                  ][i]
                }
              </p>
            ))}
            <p>
              {t(
                "Cada persona usa una licencia de cada aplicación indicada. Compra evitada es el valor mensual de las licencias reutilizadas frente a comprar todas nuevas. No reduce la factura actual. Los precios son ficticios.",
                "Each person uses one seat per listed app. Avoided purchase is the monthly value of reused seats compared with buying all seats new. It does not reduce your current bill. Prices are fictional.",
              )}
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

