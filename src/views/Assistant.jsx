import { useState, useRef } from "react";
import { ArrowRight, MessagesSquare } from "lucide-react";
import { actionPlan } from "../../shared/actions.mjs";
import { decide } from "../decision";
import ActionPlan from "../components/ActionPlan";
import "../styles/assistant.css";
export default function Assistant(props) {
  const { args, links, progress, unit, rate, t, setAlt, nav } = props;
  const tasks = actionPlan(args.rows, links, progress),
    plan = useRef();
  const [text, setText] = useState(""),
    [query, setQuery] = useState(null);
  const examples = [
    t("¿Qué reviso primero?", "What should I review first?"),
    t("¿Cuánto puedo ahorrar?", "How much could I save?"),
    t(
      "¿Puedo contratar 5 desarrolladores y 3 diseñadores con 100 USD?",
      "Can I hire 5 developers and 3 designers with 100 USD?",
    ),
    t("¿Cuánto gastamos al año?", "What is our annual spend?"),
    t("Comparar escenarios", "Compare scenarios"),
  ];
  function ask(value) {
    if (value.trim()) {
      setQuery({ text: value, unit, rate });
      setText("");
    }
  }
  const [headline, lines, target, scenario] = decide(
    query ?? { text: examples[0], unit, rate },
    { ...props, tasks },
  );
  return (
    <>
      <section className="advisor">
        <div className="ask">
          <h2>
            <MessagesSquare />
            {t("Pregunta sobre tu inventario", "Ask about your inventory")}
          </h2>
          <p>
            {t(
              "Cálculo local por reglas. Indica cantidades por perfil y el presupuesto mensual. Sin moneda explícita se usa ",
              "Local rule-based calculations. Include role counts and monthly budget. Unmarked amounts use ",
            )}
            {unit}.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <input
              maxLength={240}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label={t("Pregunta", "Question")}
              placeholder={t(
                "¿Cuánto cuesta Slack?",
                "How much does Slack cost?",
              )}
            />
            <button type="submit" className="btn">
              {t("Consultar", "Ask")}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="suggest">
            {examples.map((x) => (
              <button key={x} onClick={() => ask(x)}>
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="answer" aria-live="polite">
          <small>{query?.text ?? examples[0]}</small>
          <strong>{headline}</strong>
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          {target && (
            <button
              className="btn"
              onClick={() => {
                if (target === 5)
                  return plan.current.scrollIntoView({ block: "start" });
                if (scenario) setAlt(scenario);
                nav(target);
              }}
            >
              {scenario
                ? t("Usar como alternativa B", "Use as alternative B")
                : target === 5
                  ? t("Ver plan de acciones", "View action plan")
                  : target === 4
                    ? t("Ver comparador", "View comparison")
                    : target === 3
                      ? t("Ver hallazgos", "View findings")
                      : t("Ver inventario", "View inventory")}
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </section>
      <div ref={plan}>
        <ActionPlan {...props} tasks={tasks} />
      </div>
    </>
  );
}
