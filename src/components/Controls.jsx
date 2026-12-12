import React from "react";
import { SlidersHorizontal, RotateCcw, Info, Minus, Plus } from "lucide-react";
export default function Controls({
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
}) {
  return (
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
        step="0.01"
        value={budget}
        onChange={(e) => setBudget(+e.target.value)}
        style={{ "--pc": budget / 10 + "%" }}
      />
      <div className="line muted">
        <span>$0</span>
        <span>{money(1000)}</span>
      </div>
      <div className="line">
        <strong>{t("setMinínimo por perfil", "Minimum by role")}</strong>
        <button onClick={() => popup("info")} aria-label={t("Reglas", "Rules")}>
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
                    setMin(min.map((n, j) => n + (i === j ? v : 0)))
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
          onChange={(e) => setReview(e.target.checked)}
        />
        {t(
          "Simular recuperación de pendientes",
          "Simulate reclaiming pending seats",
        )}
      </label>
    </section>
  );
}
