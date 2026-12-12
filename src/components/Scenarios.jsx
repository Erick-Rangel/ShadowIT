import { useState, useRef } from "react";
import { FolderOpen, Save, Trash2, X } from "lucide-react";
import { requestScenario } from "../scenario-api";
import { demo } from "../../shared/engine.mjs";
import "../styles/scenarios.css";
const config = ({ min, budget, review }) => ({ min, budget, review });
export default function Scenarios({
  progress,
  links,
  profiles,
  args,
  alt,
  unit,
  rate,
  t,
  en,
  restore,
}) {
  const ref = useRef();
  const [name, setName] = useState(""),
    [items, setItems] = useState([]),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(""),
    [confirm, setConfirm] = useState(null),
    [cloud, setCloud] = useState(null);
  async function run(action, id) {
    setPending(true);
    setMessage("");
    setConfirm(null);
    try {
      if (action === "load") {
        const data = await requestScenario(action, { id });
        restore(data);
        ref.current.close();
        return;
      }
      if (action === "save") {
        await requestScenario(action, {
          name: name.trim(),
          progress,
          links,
          profiles,
          sample: args.rows === demo,
          rows: args.rows,
          current: config(args),
          alternative: config(alt),
          unit,
          rate,
        });
        setName("");
        setMessage(t("Comparación guardada.", "Comparison saved."));
      }
      if (action === "delete") {
        await requestScenario(action, { id });
        setMessage(t("Comparación eliminada.", "Comparison deleted."));
      }
      const list = await requestScenario("list");
      setCloud(list.cloud);
      setItems(list.items);
    } catch (e) {
      setMessage(
        e.message === "409"
          ? t(
              "Límite de 10. Elimina un escenario primero.",
              "Limit of 10. Delete a scenario first.",
            )
          : e.message === "404"
            ? t(
                "Este escenario ya no está disponible.",
                "This scenario is no longer available.",
              )
            : t(
                "No se pudo completar la operación. Revisa la conexión y el almacenamiento del navegador.",
                "Could not complete the request. Check your connection and browser storage.",
              ),
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <button
        className="btn library"
        onClick={() => {
          ref.current.showModal();
          setItems([]);
          run("list");
        }}
      >
        <FolderOpen />
        {t("Escenarios", "Scenarios")}
      </button>
      <dialog className="libraryBox" ref={ref} aria-labelledby="libtitle">
        <div className="line">
          <h2 id="libtitle">{t("Mis escenarios", "My scenarios")}</h2>
          <button
            aria-label={t("Cerrar", "Close")}
            onClick={() => ref.current.close()}
          >
            <X />
          </button>
        </div>
        <p>
          {cloud === false
            ? t(
                "Modo local. Los datos se pierden al reiniciar el servidor.",
                "Local mode. Data is lost when the server restarts.",
              )
            : t(
                "Hasta 10 comparaciones durante 30 días en este navegador. Si borras los datos del sitio perderás el acceso.",
                "Up to 10 comparisons for 30 days in this browser. Clearing site data removes access.",
              )}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && !pending) run("save");
          }}
        >
          <label htmlFor="scenarioName">
            {t("Guardar A y B", "Save A and B")} · {unit}
          </label>
          <div>
            <input
              id="scenarioName"
              maxLength={60}
              required
              placeholder={t(
                "Nombre sin datos personales",
                "Name without personal data",
              )}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button
              className="btn dark"
              disabled={pending || !name.trim() || items.length >= 10}
            >
              <Save />
              {t("Guardar", "Save")}
            </button>
          </div>
        </form>
        <p>
          {t(
            "Se guardan el inventario agregado, las condiciones y la tasa. Los CSV y el detalle de empleados se quedan en tu dispositivo. Abrir una comparación reemplaza el análisis actual.",
            "Saves the aggregate inventory, constraints and rate. CSVs and employee details stay on your device. Opening a comparison replaces the current analysis.",
          )}
        </p>
        <div role="status">
          {pending ? t("Procesando…", "Working…") : message}
        </div>
        {!items.length && !pending && !message && (
          <p>
            {t(
              "Todavía no tienes escenarios guardados.",
              "No saved scenarios yet.",
            )}
          </p>
        )}
        {items.map((item) => (
          <div key={item.id} className="saved">
            <div>
              <strong>{item.name}</strong>
              <small>
                {t("Vence el ", "Expires ")}
                {new Date(item.expiresAt * 1000).toLocaleDateString(
                  en ? "en-US" : "es-MX",
                )}
              </small>
            </div>
            {confirm === item.id ? (
              <>
                <button disabled={pending} onClick={() => setConfirm(null)}>
                  {t("Cancelar", "Cancel")}
                </button>
                <button
                  className="erase"
                  disabled={pending}
                  onClick={() => run("delete", item.id)}
                >
                  {t("Confirmar eliminación", "Confirm deletion")}
                </button>
              </>
            ) : (
              <>
                <button disabled={pending} onClick={() => run("load", item.id)}>
                  {t("Abrir", "Open")}
                </button>
                <button
                  disabled={pending}
                  aria-label={t("Eliminar ", "Delete ") + item.name}
                  onClick={() => setConfirm(item.id)}
                >
                  <Trash2 size={17} />
                </button>
              </>
            )}
          </div>
        ))}
      </dialog>
    </>
  );
}
