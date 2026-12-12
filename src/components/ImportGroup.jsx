import { useState } from "react";
import { Download, Upload, ArrowRight } from "lucide-react";
import { samples, join } from "../../shared/join.mjs";
export function ImportGroup({ t, en, save, finish }) {
  const [files, setFiles] = useState([]),
    [error, setError] = useState(null);
  const titles = [
    t("Empleados", "Employees"),
    t("Suscripciones", "Subscriptions"),
    t("Uso", "Usage"),
  ];
  const reasons = {
    header: t(
      "Revisa los encabezados y las comas.",
      "Check headers and commas.",
    ),
    duplicate: t("Registro duplicado.", "Duplicate entry."),
    unknown: t(
      "Empleado o aplicación sin correspondencia.",
      "Unknown employee or application.",
    ),
    excess: t(
      "Hay más asignaciones que licencias.",
      "More assignments than seats.",
    ),
    missing: t(
      "Usa de 1 a 50 aplicaciones distintas.",
      "Use 1 to 50 unique applications.",
    ),
    value: t("Revisa los valores de esta fila.", "Check row values."),
  };
  async function combine() {
    try {
      finish(join(await Promise.all(files.map((f) => f.text()))));
    } catch (e) {
      setError(
        e.index === undefined
          ? t("No se pudo leer el archivo.", "Could not read file.")
          : titles[e.index] +
              " · " +
              t("fila ", "row ") +
              e.line +
              " · " +
              reasons[e.message],
      );
    }
  }
  return (
    <div className="group">
      <p>
        {t(
          "Solo datos ficticios. Usa identificadores anónimos. Cada fila de uso representa una licencia asignada. Incluye todas las asignaciones.",
          "Test data only. Use anonymous IDs. Each usage row represents one assigned seat. Include all assignments.",
        )}
      </p>
      <p>
        {t(
          "Marca para revisión las bajas y las licencias con 90 días o más sin uso. Los identificadores de empleados permanecen en tu navegador.",
          "Former staff and seats idle for 90 days or more are flagged for review. IDs stay in your browser.",
        )}
      </p>
      {titles.map((x, i) => (
        <div key={i} className="uploadrow">
          <button
            title={t("Descargar plantilla", "Download template")}
            onClick={() => save(samples(en)[i], x)}
          >
            <Download size={15} />
            {x}
          </button>
          <label>
            <Upload size={14} />
            {files[i]?.name || t("Elegir CSV", "Choose CSV")}
            <input
              type="file"
              accept=".csv"
              aria-label={x}
              onChange={(e) => {
                const f = e.target.files[0],
                  copy = [...files];
                copy[i] = f?.size <= 2000000 ? f : null;
                setFiles(copy);
                setError(
                  f?.size > 2000000
                    ? t("Máximo 2 MB por archivo", "Maximum 2 MB per file")
                    : null,
                );
              }}
            />
          </label>
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
      <button
        className="btn dark"
        disabled={files.filter(Boolean).length !== 3}
        onClick={combine}
      >
        {t("Cruzar archivos", "Match files")}
        <ArrowRight />
      </button>
    </div>
  );
}
