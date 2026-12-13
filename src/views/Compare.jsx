import Recovery from "../components/Recovery";
import { Download, ArrowRight } from "lucide-react";
import { solve } from "../../shared/engine.mjs";
import { outcome } from "../../shared/analysis.mjs";
import { useVerification } from "../hooks/useVerification";
import { save } from "../csv";
import Controls from "../components/Controls";
export default function Compare({
  estimateA,
  t,
  roles,
  args,
  b,
  money,
  popup,
  convert,
  unit,
  apply,
  alt,
  setAlt,
}) {
  const change = (field) => (value) =>
    setAlt((old) => ({ ...old, [field]: value }));
  const { best: c, next, estimated } = solve(alt);
  const ok = useVerification(JSON.stringify(alt), c);
  const a = outcome(b),
    z = outcome(c);
  const delta = b && c ? c.n - b.n : null;
  const signed = (n) => (n > 0 ? "+" : "") + n;
  const labels = [
    t("Personas", "People"),
    t("Compra mensual", "Monthly purchase"),
    t("Compra evitada al mes", "Monthly purchase avoided"),
    ...roles,
  ];
  const heads = [
    t("Indicador", "Metric"),
    t("A · Actual", "A · Current"),
    t("B · Alternativa", "B · Alternative"),
    t("Cambio", "Change"),
  ];
  const cost = (i) => i === 1 || i === 2;
  const format = (v, i) => (v == null ? "—" : cost(i) ? money(v) : v);
  const yes = (v) => (v ? t("Sí", "Yes") : t("No", "No"));
  function exportBoth() {
    const values = labels.map((l, i) => [
      l,
      ...[a, z].map((x) => (x ? (cost(i) ? convert(x[i]) : x[i]) : "—")),
      a && z ? (cost(i) ? convert(z[i] - a[i]) : z[i] - a[i]) : "—",
    ]);
    save(
      [
        [t("Moneda", "Currency"), unit],
        heads,
        [t("Presupuesto", "Budget"), convert(args.budget), convert(alt.budget)],
        [
          t("Recuperar pendientes", "Reclaim pending"),
          yes(args.review),
          yes(alt.review),
        ],
        ...roles.map((r, i) => [
          t("Mínimo ", "Minimum ") + r,
          args.min[i],
          alt.min[i],
        ]),
        ...values,
        ...(estimated || estimateA
          ? [
              [
                t("Capacidad estimada", "Estimated capacity"),
                yes(estimateA),
                yes(estimated),
              ],
            ]
          : []),
      ],
      "ShadowIT-AB",
    );
  }
  return (
    <>
      {estimated && (
        <p role="status" className="hint">
          {t(
            "B · Capacidad estimada. Puede existir una combinación mejor.",
            "B · Estimated capacity. A better mix may exist.",
          )}
        </p>
      )}
      <div className="layout comparison">
        <div className="panel results">
          <div className="spot">
            <div className="line">
              <small>
                {t(
                  "Capacidad adicional · B frente a A",
                  "Additional capacity · B vs A",
                )}
              </small>
              <button onClick={exportBoth}>
                <Download size={16} /> CSV
              </button>
            </div>
            <strong>
              {delta === null
                ? t("Sin comparación", "Not comparable")
                : signed(delta) + " " + t("personas", "people")}
            </strong>
            {[
              [b, args],
              [c, alt],
            ].map(([plan, config], i) => (
              <div className="meter" key={i}>
                <b>{i ? "B" : "A"}</b>
                <div>
                  <div
                    style={{
                      width:
                        ((plan?.n || 0) * 100) /
                          Math.max(1, b?.n || 0, c?.n || 0) +
                        "%",
                    }}
                  />
                </div>
                <b>{plan?.n ?? "—"}</b>
                <span>
                  {money(config.budget)} ·{" "}
                  {config.review
                    ? t("Con recuperación", "Reclaim")
                    : t("Sin recuperación", "No reclaim")}
                </span>
              </div>
            ))}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {heads.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {labels.map((l, i) => (
                  <tr key={l}>
                    <td>{l}</td>
                    <td>{format(a?.[i], i)}</td>
                    <td>{format(z?.[i], i)}</td>
                    <td>
                      {a && z
                        ? cost(i)
                          ? (z[i] > a[i] ? "+" : z[i] < a[i] ? "−" : "") +
                            money(Math.abs(z[i] - a[i]))
                          : signed(z[i] - a[i])
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 className="sub">
            {t("Editar alternativa B", "Edit alternative B")}
          </h2>
          <Controls
            t={t}
            roles={roles}
            money={money}
            reset={() => setAlt(args)}
            popup={popup}
            budget={alt.budget}
            min={alt.min}
            review={alt.review}
            setBudget={change("budget")}
            setMin={change("min")}
            setReview={change("review")}
          />
          <p className="verify">
            {ok === null
              ? t("Verificando B…", "Verifying B…")
              : ok
                ? t("B verificado en el servidor", "B verified by server")
                : t("B calculado localmente", "B calculated locally")}
          </p>
          <button className="btn dark" disabled={!c} onClick={() => apply(alt)}>
            {t("Aplicar B al simulador", "Apply B to simulator")}
            <ArrowRight />
          </button>
        </div>
      </div>
      <Recovery
        key={JSON.stringify([alt.min, alt.budget])}
        {...{ alt, t, money, unit, convert }}
      />{" "}
      <div className="hint">
        {!c
          ? next
            ? t(
                "Para cumplir los mínimos de B se necesitan al mes ",
                "B requires a monthly budget of ",
              ) + money(next.cost)
            : t(
                "Revisa los perfiles con aplicaciones y el límite de 50 personas de B.",
                "Check B’s roles with apps and the 50-person limit.",
              )
          : !b
            ? t(
                "A no es viable con sus condiciones actuales.",
                "A is infeasible under its current constraints.",
              )
            : t(
                "Guarda ambos escenarios para volver a compararlos. Si cambias las condiciones de A, B se reinicia con la recuperación invertida.",
                "Save both scenarios to compare them again. Changing A resets B with the opposite recovery setting.",
              )}
      </div>
    </>
  );
}
