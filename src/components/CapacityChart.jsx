import { useState } from "react";
import { TrendingUp } from "lucide-react";
// Cada salto corresponde al costo mínimo de una combinación factible.
export default function CapacityChart({
  curve,
  budget,
  setBudget,
  t,
  money,
  unit,
  roles,
}) {
  const [hover, preview] = useState(null);
  const value = hover ?? budget;
  const points = curve.filter((x) => x.cost <= 1000),
    max = Math.max(5, Math.ceil((points.at(-1)?.n || 0) / 5) * 5);
  const selected = points.findLast((p) => p.cost <= value);
  const x = (n) => n * 0.76,
    y = (n) => 185 - (175 * n) / max;
  const path =
    points
      .map((p, i) => (i ? "H" : "M") + x(p.cost) + (i ? "V" : " ") + y(p.n))
      .join(" ") + " H760";
  const get = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(1000, Math.round(((e.clientX - r.left) / r.width) * 1000)),
    );
  };
  return (
    <section className="panel capacity">
      <div className="line">
        <h2>
          <TrendingUp />
          {t("Capacidad frente a presupuesto", "Capacity vs. budget")}
        </h2>
        <small>
          {unit} · {t("mensual", "monthly")}
        </small>
      </div>
      <div className="readout">
        <b>
          {money(value)} → {selected?.n ?? "—"} {t("personas", "people")}
        </b>
        <span>
          {selected
            ? roles.map((r, i) => r + " " + selected.roles[i]).join(" · ")
            : t("Sin plan viable", "No feasible plan")}
        </span>
      </div>
      <div
        className="plot"
        onPointerMove={(e) => preview(get(e))}
        onPointerLeave={() => preview(null)}
        onClick={(e) => {
          setBudget(get(e));
          preview(null);
        }}
      >
        <svg
          viewBox="0 0 760 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wash" x2="0" y2="1">
              <stop stopColor="#36b884" stopOpacity=".32" />
              <stop offset="1" stopColor="#36b884" stopOpacity=".03" />
            </linearGradient>
          </defs>
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              d={"M0 " + y((i * max) / 5) + "H760"}
              stroke="#dfe9e7"
              strokeDasharray="5 4"
            />
          ))}
          {points.length > 0 && (
            <>
              <path
                d={path + " V185 H" + x(points[0].cost) + " Z"}
                fill="url(#wash)"
              />
              <path
                d={path}
                fill="none"
                stroke="#0d8462"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
          <path
            d={"M" + x(value) + " 0V185"}
            stroke="#193b38"
            strokeDasharray="4 3"
          />
        </svg>
        {Array.from({ length: 6 }, (_, i) => (
          <span
            className="tick"
            style={{ top: y((i * max) / 5) / 2 + "%" }}
            key={i}
          >
            {(i * max) / 5}
          </span>
        ))}
        {selected && (
          <i style={{ left: value / 10 + "%", top: y(selected.n) / 2 + "%" }} />
        )}
        {[0, 250, 500, 750, 1000].map((v) => (
          <span className="xlabel" key={v} style={{ left: v / 10 + "%" }}>
            {money(v)}
          </span>
        ))}
      </div>
      <label>
        {t(
          "Selecciona un punto para aplicar el presupuesto",
          "Choose a point to apply the budget",
        )}
        <input
          type="range"
          value={budget}
          min="0"
          max="1000"
          step="0.01"
          style={{ "--pc": budget / 10 + "%" }}
          onChange={(e) => setBudget(+e.target.value)}
          aria-valuetext={money(budget) + " " + unit}
        />
      </label>
    </section>
  );
}
