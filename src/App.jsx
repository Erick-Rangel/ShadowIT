import Tour from "./components/Tour.jsx";
import Assistant from "./views/Assistant";
import { reconcile } from "../shared/actions.mjs";
import Prices from "./components/Prices";
import { samplePrices, prices, matches } from "../shared/prices.mjs";
import CapacityChart from "./components/CapacityChart";
import "./styles/expansion.css";
import Findings from "./views/Findings";
import Compare from "./views/Compare";
import Header from "./components/Header.jsx";
import Toolbar from "./components/Toolbar.jsx";
import Simulator from "./views/Simulator.jsx";
import Inventory from "./views/Inventory.jsx";
import ImportDialog from "./components/ImportDialog.jsx";
import { useRef, useEffect, useState } from "react";
import { sampleJoin } from "../shared/join.mjs";
import { demo, solve, nameOf } from "../shared/engine.mjs";
import { useVerification } from "./hooks/useVerification";
import { useCurrency } from "./hooks/useCurrency";
import { ShadowMap } from "./views/ShadowMap";
import { Check } from "lucide-react";
import Scenarios from "./components/Scenarios";
export default function App() {
  const [en, setEn] = useState(localStorage.lang === "en"),
    [profiles, setProfiles] = useState([]),
    [budget, setBudget] = useState(0),
    [min, setMin] = useState([0, 0, 0]),
    [review, setReview] = useState(false),
    [progress, setProgress] = useState([]),
    [links, setLinks] = useState(samplePrices),
    [rows, setRows] = useState(demo),
    [tab, setTab] = useState(0),
    [modal, setModal] = useState(false),
    [err, setError] = useState(false);
  const dialog = useRef();
  const t = (a, b) => (en ? b : a);

  const [info, setInfo] = useState(sampleJoin),
    [group, setGroup] = useState(true);
  const { fix, mx, setMX, fx, setFx, rate, unit, money, convert } =
    useCurrency();
  const roles = [
    t("Desarrollo", "Development"),
    t("Diseño", "Design"),
    t("Gestión", "Management"),
    ...profiles.map((pair) => t(...pair)),
  ];
  const cols = [
    t("Aplicación", "Application"),
    t("Contratadas", "Purchased"),
    t("Asignadas", "Assigned"),
    t("Por revisar", "To review"),
    t("Precio mensual (USD)", "Monthly price (USD)"),
  ];
  const shownCols = cols.map((c) => c.replace("USD", unit));
  const [selected, setSelected] = useState(1);
  const labels = [
    t("Simulador", "Simulator"),
    t("Inventario", "Inventory"),
    t("Mapa de licencias", "License map"),
    t("Hallazgos", "Findings"),
    t("Comparador", "Compare"),
    t("Asistente", "Assistant"),
  ];
  const args = { rows, budget, review, min },
    key = JSON.stringify(args);
  const apps = rows.map(nameOf);
  const { best: b, next, free, curve, estimated } = solve(args);
  const [draft, setDraft] = useState(null);
  const alt = draft?.key === key ? draft.alt : { ...args, review: !review };
  function setAlt(value) {
    setDraft({ key, alt: typeof value === "function" ? value(alt) : value });
  }
  function restore({
    sample,
    rows,
    current,
    alternative,
    profiles = [],
    progress = [],
    links = [],
  }) {
    const source =
      sample && JSON.stringify(rows) === JSON.stringify(demo) ? demo : rows;
    setProgress(progress);
    setRows(source);
    setLinks(links);
    setInfo(source === demo ? sampleJoin : null);
    setSelected(0);
    setMin(current.min);
    setReview(current.review);
    setBudget(current.budget);
    setProfiles(profiles);
    const restoredKey = JSON.stringify({
      rows: source,
      budget: current.budget,
      review: current.review,
      min: current.min,
    });
    setDraft({ key: restoredKey, alt: { ...alternative, rows: source } });
    nav(4);
  }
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
  const ok = useVerification(key, b);
  function reset() {
    setDraft(null);
    setSelected(0);
    setMin(min.map(() => 0));
    setReview(false);
    setBudget(0);
  }
  function resetImport(list = []) {
    setProgress([]);
    setLinks([]);
    reset();
    setProfiles(list);
    setMin(Array(3 + list.length).fill(0));
  }
  function popup(type) {
    setError(false);
    setModal(type);
    dialog.current.showModal();
  }
  function updateLinks(list) {
    setProgress(reconcile(rows, links, progress, rows, list));
    setLinks(list);
  }
  function nav(i) {
    setTab(i);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <Header {...{ t, tab, nav, labels, unit, setMX, en, setEn }} />
      <main className="wrap">
        <Toolbar
          tour={
            <Tour
              {...{
                t,
                unit,
                money,
                convert,
                roles,
                en,
                setEn,
                mx,
                setMX,
                fix,
                rate,
              }}
            />
          }
          estimated={estimated}
          report={{
            fix,
            progress,
            links,
            args,
            alt,
            unit,
            rate,
            t,
            money,
            roles,
            en,
            info,
          }}
          scenarios={
            <Scenarios
              {...{
                args,
                alt,
                unit,
                rate,
                t,
                en,
                profiles,
                links,
                progress,
                restore,
              }}
            />
          }
          {...{
            t,
            rows,
            unit,
            tab,
            labels,
            popup,
            b,
            profiles,
            shownCols,
            convert,
            plan,
            data,
            budget,
            review,
            roles,
            mx,
            rate,
            fix,
            fx,
            setFx,
          }}
        />{" "}
        {estimated && (
          <p role="status" className="hint">
            {t(
              "A · Capacidad estimada por la cantidad de licencias compartidas. El plan respeta los mínimos y el presupuesto, pero podría existir una combinación mejor.",
              "A · Estimated capacity due to overlapping licenses. Plans respect minimums and budget, but a better mix may exist.",
            )}
          </p>
        )}
        {tab === 5 && (
          <Assistant
            {...{
              args,
              alt,
              links,
              progress,
              setProgress,
              t,
              profiles,
              roles,
              money,
              convert,
              unit,
              rate,
              setAlt,
              nav,
            }}
          />
        )}
        {tab === 2 && (
          <ShadowMap
            {...{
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
              nav,
            }}
          />
        )}
        {tab === 3 && (
          <Findings
            {...{ t, rows, info, money, nav, setSelected, unit, convert }}
          />
        )}
        {tab === 3 && (
          <Prices {...{ rows, links, setLinks: updateLinks, t, money, unit }} />
        )}{" "}
        {tab === 4 && (
          <Compare
            estimateA={estimated}
            key={key}
            alt={alt}
            setAlt={setAlt}
            {...{ t, roles, args, b, money, popup, convert, unit }}
            apply={(x) => {
              setBudget(x.budget);
              setMin(x.min);
              setReview(x.review);
              nav(0);
            }}
          />
        )}
        {!tab && (
          <Simulator
            {...{
              t,
              b,
              money,
              roles,
              reset,
              budget,
              setBudget,
              popup,
              min,
              setMin,
              review,
              setReview,
              next,
              add,
            }}
          />
        )}
        {!tab && (
          <CapacityChart
            {...{ curve, budget, setBudget, t, money, unit, roles }}
          />
        )}
        {tab < 2 && (
          <Inventory
            pricing={
              <Prices
                {...{ rows, links, setLinks: updateLinks, t, money, unit }}
              />
            }
            profileProps={{
              profiles,
              min,
              onChange: (list, newRows, mins) => {
                setRows(newRows);
                setProfiles(list);
                setMin(mins);
                setDraft(null);
              },
            }}
            {...{
              roles,
              setRows: (list) => {
                setProgress(reconcile(rows, links, progress, list, links));
                setRows(list);
                setLinks((old) =>
                  old.filter((id) =>
                    prices.some(
                      (p) =>
                        p.id === id &&
                        list.map(nameOf).some((n) => matches(n, p)),
                    ),
                  ),
                );
              },
              setInfo,
              setSelected,
              t,
              tab,
              popup,
              b,
              shownCols,
              plan,
              rows,
              data,
              money,
            }}
          />
        )}{" "}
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
              nav(0);
              setRows(demo);
              setInfo(sampleJoin);
              resetImport();
              setLinks(samplePrices);
            }}
          >
            {t("Restaurar datos de prueba", "Restore sample data")}
          </button>
        </footer>
      </main>
      <ImportDialog
        {...{
          dialog,
          modal,
          group,
          setGroup,
          t,
          en,
          cols,
          roles,
          err,
          setError,
          setRows,
          setInfo,
          reset: resetImport,
          nav,
          setTab,
          args,
        }}
      />{" "}
    </>
  );
}
