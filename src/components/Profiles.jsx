import { useState, useEffect, useRef } from "react";
import { Plus, Pencil, X } from "lucide-react";
import {
  maskOf,
  nameOf,
  maxProfiles,
  validProfiles,
} from "../../shared/engine.mjs";
import "../styles/profiles.css";

export default function Profiles({ profiles, roles, rows, min, onChange, t }) {
  const [index, setIndex] = useState(null),
    [error, setError] = useState(false);
  const dialog = useRef();
  useEffect(() => {
    setError(false);
    if (index !== null) dialog.current.showModal();
  }, [index]);
  const current = profiles[index - 3];
  function commit(form) {
    const list = profiles.slice(),
      mins = min.slice(),
      bit = 1 << index;
    if (form) {
      const es = form.get("es").trim(),
        en = form.get("en").trim();
      list[index - 3] = [es || en, en || es];
      if (!validProfiles(list) || !form.has("app")) return setError(true);
      mins[index] ??= 0;
    } else {
      if (
        !window.confirm(
          t(
            "¿Eliminar este perfil y su mínimo?",
            "Delete this role and its minimum?",
          ),
        )
      )
        return;
      list.splice(index - 3, 1);
      mins.splice(index, 1);
    }
    const selected = new Set(form?.getAll("app"));
    const updated = rows.map((row, i) => {
      const mask = maskOf(row, i);
      // Al eliminar un perfil, se desplazan sus sucesores junto con sus mínimos.
      const next = form
        ? (mask & ~bit) | (selected.has(String(i)) ? bit : 0)
        : (mask & (bit - 1)) | ((mask >> 1) & ~(bit - 1));
      return [...row.slice(0, 4), nameOf(row, i), next];
    });
    onChange(list, updated, mins);
    setIndex(null);
  }
  const add = t("Agregar perfil", "Add role"),
    edit = t("Editar perfil", "Edit role");
  return (
    <section className="panel profiles">
      <div className="line">
        <h2>{t("Perfiles profesionales", "Job roles")}</h2>
        <button
          className="btn"
          disabled={profiles.length >= maxProfiles}
          onClick={() => setIndex(roles.length)}
        >
          <Plus />
          {add}
        </button>
      </div>
      <p>
        {t(
          "Define las aplicaciones que necesita cada incorporación. Puedes agregar hasta " +
            maxProfiles +
            " perfiles a los tres iniciales.",
          "Choose the apps each new hire needs. You can add up to " +
            maxProfiles +
            " roles to the three defaults.",
        )}
      </p>
      <div className="roleList">
        {roles.map((name, k) => (
          <article key={k}>
            <div className="line">
              <b>{name}</b>
              {k >= 3 && (
                <button
                  aria-label={edit + " " + name}
                  onClick={() => setIndex(k)}
                >
                  <Pencil size={16} />
                </button>
              )}
            </div>
            {rows
              .map(nameOf)
              .filter((_, i) => maskOf(rows[i], i) & (1 << k))
              .join(" · ") || t("Sin aplicaciones", "No apps")}
          </article>
        ))}
      </div>
      {index !== null && (
        <dialog
          className="editor roleEditor"
          ref={dialog}
          onClose={() => setIndex(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit(new FormData(e.currentTarget));
            }}
          >
            <div className="line">
              <h2>{current ? edit : add}</h2>
              <button
                type="button"
                aria-label={t("Cerrar", "Close")}
                onClick={() => setIndex(null)}
              >
                <X />
              </button>
            </div>
            <p>
              {t(
                "Si escribes un solo nombre se usará en ambos idiomas.",
                "Enter one name to use it in both languages.",
              )}
            </p>
            <div className="fields">
              {["es", "en"].map((lang, i) => (
                <label key={lang}>
                  {i
                    ? t("Nombre en inglés", "English name")
                    : t("Nombre en español", "Spanish name")}
                  <input
                    name={lang}
                    maxLength={24}
                    defaultValue={current?.[i]}
                  />
                </label>
              ))}
            </div>
            <p>
              {t(
                "Aplicaciones necesarias por persona",
                "Required apps per person",
              )}
            </p>
            <div className="checks">
              {rows.map((r, i) => (
                <label key={i}>
                  <input
                    type="checkbox"
                    name="app"
                    value={i}
                    defaultChecked={!!(maskOf(r, i) & (1 << index))}
                  />
                  {nameOf(r, i)}
                </label>
              ))}
            </div>
            {error && (
              <p role="alert">
                {t(
                  "Usa un nombre único que empiece con letra o número y selecciona al menos una aplicación.",
                  "Use a unique name starting with a letter or number and select at least one app.",
                )}
              </p>
            )}
            <div className="line">
              <button type="submit" className="btn dark">
                {t("Guardar perfil", "Save role")}
              </button>
              {current && (
                <button
                  type="button"
                  className="erase"
                  onClick={() => commit(null)}
                >
                  {t("Eliminar perfil", "Delete role")}
                </button>
              )}
            </div>
          </form>
        </dialog>
      )}
    </section>
  );
}
