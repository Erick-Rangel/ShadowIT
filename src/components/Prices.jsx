import { useRef, useState } from "react";
import { ExternalLink, X, BookOpen } from "lucide-react";
import {
  prices,
  label,
  checked,
  audit,
  matches,
} from "../../shared/prices.mjs";
import { nameOf } from "../../shared/engine.mjs";
import "../styles/prices.css";

export default function Prices({ rows, links, setLinks, t, money, unit }) {
  const dialog = useRef(),
    [filter, filterBy] = useState("");
  const { items, total, flagged } = audit(rows, links);
  const names = rows.map(nameOf);
  const show = (app = "") => {
    filterBy(app);
    dialog.current.showModal();
  };
  function choose(app, id) {
    const next = links.filter(
      (k) => !prices.some((p) => p.app === app && p.id === k),
    );
    setLinks(id ? [...next, id] : next);
    dialog.current.close();
  }
  const cash = (c) => money(c / 100);
  const apps = [...new Set(prices.map((p) => p.app))];
  const source = (p) => (
    <a href={p.url} target="_blank" rel="noopener noreferrer">
      {t("Fuente oficial", "Official source")} <ExternalLink size={13} />
    </a>
  );
  return (
    <section className="panel priceReview">
      <div className="line">
        <h2>{t("Detector de sobrecostos", "Price variance review")}</h2>
        <button className="btn" onClick={() => show()}>
          <BookOpen />
          {t("Catálogo de precios", "Price catalog")}
        </button>
      </div>
      <div className="priceMetrics">
        <div>
          {t("Exceso mensual", "Monthly excess")} · {unit}
          <strong>{cash(total)}</strong>
        </div>
        <div>
          {t("Proyección anual", "Annual projection")} · {unit}
          <strong>{cash(total * 12)}</strong>
        </div>
        <div>
          {t("Aplicaciones comparadas", "Apps compared")}
          <strong>
            {items.length} / {rows.length}
          </strong>
        </div>
        <div>
          {t("Por encima del precio público", "Above list price")}
          <strong>{flagged}</strong>
        </div>
      </div>
      <p>
        {t(
          "Compara el mismo plan, plazo y tipo de licencia. Verifica impuestos y extras antes de negociar. Estas diferencias pueden coincidir con licencias sin uso y no representan ahorro confirmado.",
          "Match plan, term and seat type. Check taxes and extras before negotiating. Differences can overlap with idle seats and are not confirmed savings.",
        )}
      </p>
      {items.map((p) => (
        <article key={p.id}>
          <div>
            <b>{p.name}</b> · {label(p, t)}
            <small>
              {p.seats} {t("licencias", "seats")} · {source(p)}
            </small>
          </div>
          <div>
            {t("Contrato / público", "Contract / list")}
            <small>
              {cash(p.paid)} / {cash(p.cents)}
            </small>
          </div>
          <div className={p.excess ? "excess" : ""}>
            <b>
              {p.delta > 0 ? "+" : ""}
              {p.percent.toFixed(1)}%
            </b>
            <small>
              {p.excess
                ? cash(p.excess) + t(" de más al mes", " extra per month")
                : p.seats
                  ? t("Sin sobrecosto", "No excess")
                  : t("Sin licencias", "No seats")}
            </small>
          </div>
          <button className="btn" onClick={() => show(p.app)}>
            {t("Cambiar plan", "Change plan")}
          </button>
        </article>
      ))}
      <div className="unlinked">
        {names
          .filter((n) => !items.some((p) => p.name === n))
          .map((n) => {
            const p = prices.find((x) => matches(n, x));
            return p ? (
              <button key={n} className="btn" onClick={() => show(p.app)}>
                + {n} · {t("Elegir plan", "Choose plan")}
              </button>
            ) : (
              <span key={n}>
                {n} · {t("Sin referencia", "No reference")}
              </span>
            );
          })}
      </div>
      <small>
        {t(
          "Tarifas públicas de EE. UU. verificadas el ",
          "US list prices checked on ",
        )}
        {checked} · {t("por licencia al mes", "per seat per month")} · {unit}
      </small>
      <dialog ref={dialog} aria-label={t("Precios públicos", "List prices")}>
        <div className="line">
          <h2>{filter || t("Catálogo de precios", "Price catalog")}</h2>
          <button
            aria-label={t("Cerrar", "Close")}
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <p>
          {t(
            "Precio mensual equivalente por licencia. En Zendesk se cobra por agente. Elegir una referencia conserva el precio contratado. Agrega las aplicaciones que falten desde Inventario.",
            "Monthly equivalent per seat. Zendesk charges per agent. Choosing a reference preserves the contract price. Add missing apps in Inventory.",
          )}{" "}
          · {unit} · {checked}
        </p>
        {apps
          .filter((app) => !filter || app === filter)
          .map((app) => {
            const plans = prices.filter((p) => p.app === app),
              found = names.some((n) => matches(n, plans[0]));
            return (
              <div className="priceGroup" key={app}>
                <div className="line">
                  <b>{app}</b>
                  {source(plans[0])}
                </div>
                {plans.map((p) => (
                  <button
                    className="priceChoice"
                    key={p.id}
                    disabled={!found}
                    aria-pressed={links.includes(p.id)}
                    onClick={() => choose(app, p.id)}
                  >
                    <span>{label(p, t)}</span>
                    <b>{cash(p.cents)}</b>
                  </button>
                ))}
                {plans.some((p) => links.includes(p.id)) && (
                  <button className="unlink" onClick={() => choose(app, null)}>
                    {t("Quitar referencia", "Remove reference")}
                  </button>
                )}
              </div>
            );
          })}
      </dialog>
    </section>
  );
}
