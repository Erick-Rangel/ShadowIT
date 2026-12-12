import Controls from "../components/Controls";
import {
  ArrowRight,
  CodeXml,
  PenTool,
  BriefcaseBusiness,
  UsersRound,
  Lightbulb,
} from "lucide-react";
import Art from "../components/Art";
export default function Simulator({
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
}) {
  return (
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
              const Icon =
                [CodeXml, PenTool, BriefcaseBusiness][i] ?? UsersRound;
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
        <Controls
          {...{
            t,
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
          }}
        />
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
                  "Hasta 50 personas. Revisa los mínimos y los perfiles con aplicaciones asignadas.",
                  "Up to 50 people. Check minimums and roles with assigned apps.",
                )}
          </p>
        </div>
        {next && next.cost <= 1000 && (
          <button onClick={() => setBudget(next.cost)}>
            {t("Probar con ", "Try ") + money(next.cost)}
            <ArrowRight />
          </button>
        )}
      </section>
    </>
  );
}
