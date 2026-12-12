import { useRef } from "react";
import { apps, demo, solve } from "../../shared/engine.mjs";
import { save } from "../csv.js";
import { X, Upload, Download } from "lucide-react";
import Papa from "papaparse";
import { ImportGroup } from "./ImportGroup";
export default function ImportDialog({
  dialog,
  modal,
  group,
  setGroup,
  t,
  en,
  cols,
  roles,
  err,
  setError,
  setRows,
  setInfo,
  reset,
  nav,
  setTab,
  args,
}) {
  const file = useRef();
  async function load(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      if (f.size > 20000) throw Error();
      const parsed = Papa.parse(await f.text(), {
        skipEmptyLines: "greedy",
        delimiter: ",",
      });
      if (
        parsed.errors.length ||
        parsed.data.length !== 7 ||
        !["Aplicación", "Application"].includes(parsed.data[0][0]) ||
        parsed.data[0].some(
          (x, i) =>
            ![
              [
                "Aplicación",
                "Contratadas",
                "Asignadas",
                "Por revisar",
                "Precio mensual (USD)",
              ],
              [
                "Application",
                "Purchased",
                "Assigned",
                "To review",
                "Monthly price (USD)",
              ],
            ].some((h) => h[i] === x),
        ) ||
        parsed.data[0].length !== 5
      )
        throw Error();
      const input = apps.map((a) => {
        const r = parsed.data.slice(1).find((r) => r[0] === a);
        if (!r || r.length !== 5 || r.slice(1).some((x) => !/^\d+$/.test(x)))
          throw Error();
        return r.slice(1).map(Number);
      });
      solve({ ...args, rows: input });
      setInfo(null);
      setRows(input);
      reset();
      dialog.current.close();
      setTab(1);
    } catch {
      setError(true);
    }
  }
  return (
    <dialog ref={dialog}>
      <div className="line">
        <h2>
          {modal === "csv"
            ? t("Importar inventario", "Import inventory")
            : t("Reglas del simulador", "Simulator rules")}
        </h2>
        <button
          onClick={() => dialog.current.close()}
          aria-label={t("Cerrar", "Close")}
        >
          <X />
        </button>
      </div>
      {modal === "csv" && (
        <div className="tabs">
          <button aria-pressed={group} onClick={() => setGroup(true)}>
            {t("Cruzar tres archivos", "Match three files")}
          </button>
          <button aria-pressed={!group} onClick={() => setGroup(false)}>
            {t("Consolidado", "Consolidated")}
          </button>
        </div>
      )}
      {modal === "csv" && group ? (
        <ImportGroup
          {...{ t, en, save }}
          finish={(result) => {
            setRows(result.rows);
            setInfo(result);
            reset();
            dialog.current.close();
            nav(2);
          }}
        />
      ) : modal === "csv" ? (
        <>
          <p>
            {t(
              "Importación en USD únicamente. Usa solo datos de prueba. Conserva los encabezados y las seis aplicaciones de la plantilla. Usa números enteros y precios mensuales positivos en USD.",
              "USD imports only. Use test data only. Keep the headers and six apps in the template. Use whole numbers and positive monthly prices in USD.",
            )}
          </p>
          <p>
            {t(
              "Por revisar es un subconjunto de Asignadas. Solo se envían cantidades y precios al servidor para el cálculo.",
              "To review is a subset of Assigned. Only counts and prices are sent to the server for calculation.",
            )}
          </p>
          <button
            className="btn"
            onClick={() =>
              save([cols, ...demo.map((r, i) => [apps[i], ...r])], "ShadowIT")
            }
          >
            <Download />
            {t("Plantilla CSV", "CSV template")}
          </button>
          <input hidden ref={file} type="file" accept=".csv" onChange={load} />
          <button className="btn dark" onClick={() => file.current.click()}>
            <Upload />
            {t("Elegir archivo", "Choose file")}
          </button>
          {err && (
            <p role="alert">
              {t(
                "Revisa la plantilla, el separador de comas y las cantidades.",
                "Check template, comma separator and counts.",
              )}
            </p>
          )}
        </>
      ) : (
        <>
          <p>
            {t(
              "Maximizamos las incorporaciones (hasta 50). A igual capacidad, elegimos la compra más barata y luego priorizamos desarrollo y diseño. Se requiere al menos una persona en gestión por cada cinco en desarrollo.",
              "We maximize new hires (up to 50), then minimize purchases and prioritize development, then design. At least one manager is required per five developers.",
            )}
          </p>
          {roles.map((r, i) => (
            <p key={r}>
              <b>{r}</b> ·{" "}
              {
                [
                  "GitHub, Jira, Slack, Notion",
                  "Figma, Adobe, Slack, Notion",
                  "Jira, Slack, Notion",
                ][i]
              }
            </p>
          ))}
          <p>
            {t(
              "Cada persona usa una licencia de cada aplicación indicada. Compra evitada es el valor mensual de las licencias reutilizadas frente a comprar todas nuevas. No reduce la factura actual. Los precios son ficticios.",
              "Each person uses one seat per listed app. Avoided purchase is the monthly value of reused seats compared with buying all seats new. It does not reduce your current bill. Prices are fictional.",
            )}
          </p>
        </>
      )}
    </dialog>
  );
}
