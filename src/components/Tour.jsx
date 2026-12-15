import Fix from "./Fix";
import { useRef, useEffect, useState } from "react";
import { X, ChevronRight, ChevronLeft, Play } from "lucide-react";
import { demo, solve } from "../../shared/engine.mjs";
import { sampleJoin } from "../../shared/join.mjs";
import { ShadowMap } from "../views/ShadowMap";
import Findings from "../views/Findings";
import Recovery from "./Recovery";
import Audience from "./Audience";
import "../styles/tour.css";

// El recorrido tiene su propio estado. Nunca sustituye el escenario del visitante.
const trial = { rows: demo, budget: 0, min: [0, 0, 0], review: true };
export default function Tour({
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
}) {
  const ref = useRef(),
    content = useRef();
  const [step, go] = useState(() =>
    new URLSearchParams(location.search).get("tour") === "1" ? 0 : null,
  );
  const [review, setReview] = useState(false),
    [selected, setSelected] = useState(5);
  const { best, free } = step === 0 ? solve({ ...trial, review }) : {};
  const cash = (v) => money(v) + " " + unit;
  const pages = [
    [
      t(
        "¿Caben 14 personas sin comprar licencias?",
        "Can we onboard 14 people without buying seats?",
      ),
      t(
        "Partimos de 80 empleados y seis aplicaciones. Activa la recuperación en el mapa o elige una herramienta para ver qué perfiles dependen de ella.",
        "Start with 80 employees and six apps. Toggle recovery on the map or choose an app to see which roles depend on it.",
      ),
    ],
    [
      t("11 licencias por revisar", "11 seats to review"),
      t(
        "Filtra las bajas o las cuentas con 90 días sin uso. El valor mensual por revisar es ",
        "Filter departures or seats idle for 90 days. Monthly value to review is ",
      ) +
        cash(219) +
        t(". No es un ahorro confirmado.", ". This is not confirmed savings."),
    ],
    [
      t("Bastan tres reasignaciones", "Three reassignments are enough"),
      t(
        "Prueba sin recuperar y luego usa la sugerencia. Con una licencia de Jira y dos de Adobe, la compra adicional baja de ",
        "Try without recovery, then use the suggestion. With one Jira seat and two Adobe seats, extra purchases fall from ",
      ) +
        cash(30) +
        t(" a ", " to ") +
        cash(0) +
        ".",
    ],
    [
      t("Pruébalo a otra escala", "Try a different scale"),
      t(
        "Compara tres inventarios de ejemplo. Son pruebas de funcionamiento, sin datos reales.",
        "Compare three sample inventories. These are functional tests using synthetic data.",
      ),
    ],
  ];
  function close() {
    ref.current.close();
    go(null);
    setReview(false);
    setSelected(5);
    const u = new URL(location.href);
    if (u.searchParams.has("tour")) {
      u.searchParams.delete("tour");
      history.replaceState(null, "", u);
    }
  }
  useEffect(() => {
    if (step !== null) {
      if (!ref.current.open) ref.current.showModal();
      content.current.scrollTop = 0;
      content.current.focus({ preventScroll: true });
    }
  }, [step]);
  return (
    <>
      <button className="tourStart" onClick={() => go(0)}>
        <Play size={13} fill="currentColor" />
        {t("Recorrido guiado", "Guided tour")}
      </button>
      <dialog
        ref={ref}
        className="tour"
        aria-labelledby="tourName"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {step !== null && (
          <>
            <div className="tourTop">
              <b id="tourName">ShadowIT · {t("Recorrido", "Tour")}</b>
              <button
                onClick={() => setEn(!en)}
                aria-label={t("Cambiar idioma", "Switch language")}
              >
                {en ? "ES" : "EN"}
              </button>
              <button
                onClick={() => setMX(!mx)}
                aria-label={t("Cambiar moneda", "Switch currency")}
              >
                {unit} ⇄
              </button>
              <button
                onClick={close}
                aria-label={t("Cerrar recorrido", "Close tour")}
              >
                <X size={20} />
              </button>
            </div>
            <div className="tourProgress">
              <div style={{ width: (100 * (step + 1)) / pages.length + "%" }} />
            </div>
            {mx && <Fix {...{ fix, rate, t }} />}
            <div className="tourBody" ref={content} tabIndex={-1}>
              <div aria-live="polite">
                <h2>{pages[step][0]}</h2>
                <p>{pages[step][1]}</p>
              </div>
              {step === 0 && (
                <ShadowMap
                  tour
                  selected={selected}
                  t={t}
                  rows={demo}
                  info={sampleJoin}
                  roles={roles.slice(0, 3)}
                  b={best}
                  free={free}
                  money={money}
                  review={review}
                  setReview={setReview}
                  nav={() => go(2)}
                />
              )}
              {step === 1 && (
                <Findings
                  tour
                  {...{ t, money, unit, convert, setSelected }}
                  rows={demo}
                  info={sampleJoin}
                  nav={(i) => go(i === 2 ? 0 : 2)}
                />
              )}
              {step === 2 && (
                <Recovery tour alt={trial} {...{ t, money, unit, convert }} />
              )}
              {step === 3 && <Audience {...{ t, en, money, unit }} />}
            </div>
            <div className="tourBottom">
              <button disabled={!step} onClick={() => go(step - 1)}>
                <ChevronLeft size={15} />
                {t("Atrás", "Back")}
              </button>
              <b>
                {step + 1} / {pages.length}
              </b>
              <button
                className="btn dark"
                onClick={() =>
                  step === pages.length - 1 ? close() : go(step + 1)
                }
              >
                {step === pages.length - 1
                  ? t("Finalizar", "Finish")
                  : t("Siguiente", "Next")}
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
