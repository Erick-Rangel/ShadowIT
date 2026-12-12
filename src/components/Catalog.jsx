import { useRef, useState } from "react";
import { Plus, X, Trash2 } from "lucide-react";
import { nameOf, maskOf, totals, validate } from "../../shared/engine.mjs";
export default function Catalog({
  rows,
  roles,
  t,
  money,
  setRows,
  setInfo,
  setSelected,
  editor,
}) {
  const dialog = useRef(),
    [version, refresh] = useState(0),
    [index, setIndex] = useState(-1),
    [error, setError] = useState(false),
    [remove, ask] = useState(false);
  const current = rows[index],
    total = totals(rows);
  const defaults = current || [1, 0, 0, 0];
  function open(i) {
    refresh((x) => x + 1);
    setIndex(i);
    setError(false);
    ask(false);
    dialog.current.showModal();
  }
  editor.current = open;
  function commit(value) {
    const list = rows.map((r, i) => [
      ...r.slice(0, 4),
      nameOf(r, i),
      maskOf(r, i),
    ]);
    if (!value) list.splice(index, 1);
    else if (index === -1) list.push(value);
    else list[index] = value;
    try {
      validate(list);
    } catch {
      setError(true);
      return;
    }
    // Se conserva la evidencia solo si siguen coincidiendo los registros originales.
    setInfo((old) => {
      if (!old) return null;
      const details = [...old.details];
      if (!value) details.splice(index, 1);
      else if (
        current &&
        (value[1] !== current[1] ||
          value[2] !== current[2] ||
          value[4] !== nameOf(current, index))
      )
        details[index] = null;
      return { ...old, details };
    });
    setRows(list);
    setSelected(0);
    dialog.current.close();
  }
  function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const mask = roles.reduce(
      (sum, _, k) => sum + (form.has("r" + k) ? 1 << k : 0),
      0,
    );
    commit(
      [0, 1, 2, 3]
        .map((i) => Number(form.get("v" + i)))
        .concat(form.get("app").trim(), mask),
    );
  }
  return (
    <section className="catalog panel">
      <div className="line">
        <h2>{t("Gasto de la empresa", "Company spend")}</h2>
        <button
          className="btn dark"
          disabled={rows.length >= 50}
          onClick={() => open(-1)}
        >
          <Plus />
          {t("Agregar aplicación", "Add application")}
        </button>
      </div>
      <div className="business">
        {[
          [t("Aplicaciones", "Applications"), rows.length],
          [t("Licencias contratadas", "Purchased seats"), total.licenses],
          [t("Gasto mensual", "Monthly spend"), money(total.monthly)],
          [t("Proyección anual", "Annual projection"), money(total.annual)],
        ].map(([x, y]) => (
          <div key={x}>
            {x}
            <b>{y}</b>
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="editor">
        <form key={version} onSubmit={submit}>
          <div className="line">
            <h2>
              {current
                ? t("Editar aplicación", "Edit application")
                : t("Agregar aplicación", "Add application")}
            </h2>
            <button
              type="button"
              onClick={() => dialog.current.close()}
              aria-label={t("Cerrar", "Close")}
            >
              <X />
            </button>
          </div>
          <label>
            {t("Nombre de la aplicación", "Application name")}
            <input
              name="app"
              required
              maxLength="40"
              placeholder="Zendesk"
              defaultValue={current ? nameOf(current, index) : ""}
            />
          </label>
          <div className="fields">
            {[
              t("Contratadas", "Purchased"),
              t("Asignadas", "Assigned"),
              t("Por revisar", "To review"),
              t("USD por licencia al mes", "USD per seat per month"),
            ].map((label, i) => (
              <label key={label}>
                {label}
                <input
                  name={"v" + i}
                  type="number"
                  required
                  min={i === 3 ? "0.01" : "0"}
                  step={i === 3 ? "0.01" : "1"}
                  max="100000"
                  defaultValue={defaults[i] || (i === 3 ? "" : 0)}
                />
              </label>
            ))}
          </div>
          <p>
            {t(
              "Por revisar se incluye en asignadas. Marca quién necesita una licencia al incorporarse. Sin perfiles, solo cuenta en el gasto empresarial.",
              "Seats to review are included in assigned seats. Select who needs a seat when hired. Without roles, only company spend is affected.",
            )}
          </p>
          <div className="checks">
            {roles.map((r, k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  name={"r" + k}
                  defaultChecked={
                    !!(current && maskOf(current, index) & (1 << k))
                  }
                />
                {r}
              </label>
            ))}
          </div>
          {error && (
            <p role="alert">
              {t(
                "Usa un nombre único que comience con letra o número. Revisa las cantidades: por revisar ≤ asignadas ≤ contratadas.",
                "Use a unique name starting with a letter or number. Check counts: to review ≤ assigned ≤ purchased.",
              )}
            </p>
          )}
          <div className="line">
            <button className="btn dark" type="submit">
              {t("Guardar cambios", "Save changes")}
            </button>
            {current && rows.length > 1 && (
              <button
                className="erase"
                type="button"
                onClick={() => (remove ? commit(null) : ask(true))}
              >
                <Trash2 size={15} />
                {remove
                  ? t("Confirmar eliminación", "Confirm deletion")
                  : t("Eliminar", "Delete")}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </section>
  );
}
