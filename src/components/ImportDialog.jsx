import { useRef } from "react";
import {
  maxProfiles,
  validProfiles,
  apps,
  demo,
  solve,
  defaultMask,
  maskOf,
  nameOf,
} from "../../shared/engine.mjs";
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
        parsed.data.length < 2 ||
        parsed.data.length > 51 ||
        !["Aplicación", "Application"].includes(parsed.data[0][0]) ||
        parsed.data[0].slice(0, 5).some(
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
        (parsed.data[0].length !== 5 &&
          (parsed.data[0].length < 8 ||
            parsed.data[0].length > 8 + maxProfiles)) ||
        (parsed.data[0].length >= 8 &&
          ![
            "Desarrollo,Diseño,Gestión",
            "Development,Design,Management",
          ].includes(parsed.data[0].slice(5, 8).join(",")))
      )
        throw Error();
      const input = parsed.data.slice(1).map((r) => {
        if (
          r.length !== parsed.data[0].length ||
          r.slice(1, 4).some((x) => !/^\d+$/.test(x)) ||
          r.slice(5).some((x) => !["1", "0"].includes(x))
        )
          throw Error();
        const name = r[0].trim(),
          mask =
            r.length === 5
              ? defaultMask(name)
              : r.slice(5).reduce((m, x, i) => m | (+x << i), 0);
        return [...r.slice(1, 5).map(Number), name, mask];
      });
      const profiles = parsed.data[0]
        .slice(8)
        .map((h) =>
          h.includes("|") ? h.split("|").map((x) => x.trim()) : [h, h],
        );
      if (!validProfiles(profiles)) throw Error();
      solve({ ...args, rows: input, min: Array(3 + profiles.length).fill(0) });
      setInfo(null);
      setRows(input);
      reset(profiles);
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
              "Importación en USD únicamente. Usa solo datos de prueba. Incluye de 1 a 50 aplicaciones. Usa cantidades enteras, precios con hasta dos decimales y 1 o 0 para cada perfil.",
              "USD imports only. Use test data only. Include 1 to 50 apps. Use whole counts, up to two decimal places for prices and 1 or 0 for each role.",
            )}
          </p>
          <p>
            {t(
              "Por revisar es un subconjunto de Asignadas. Solo se envían nombres de aplicaciones, perfiles, cantidades y precios al servidor para el cálculo.",
              "To review is a subset of Assigned. Only app names, roles, counts and prices are sent to the server for calculation.",
            )}
          </p>
          <button
            className="btn"
            onClick={() =>
              save(
                [
                  [...cols, ...roles.slice(0, 3)],
                  ...demo.map((r, i) => [
                    apps[i],
                    ...r,
                    ...roles
                      .slice(0, 3)
                      .map((_, k) => Number(!!(maskOf(r, i) & (1 << k)))),
                  ]),
                ],
                "ShadowIT",
              )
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
              "Maximizamos las incorporaciones (hasta 50). A igual capacidad, elegimos la compra más barata y luego priorizamos desarrollo y diseño. Cuando hay demasiados cruces indicamos si la capacidad es estimada. Se requiere al menos una persona en gestión por cada cinco en desarrollo.",
              "We maximize new hires (up to 50), then minimize purchases and prioritize development, then design. For complex overlaps, estimates are labeled. At least one manager is required per five developers.",
            )}
          </p>
          {roles.map((r, i) => (
            <p key={r}>
              <b>{r}</b> ·{" "}
              {args.rows
                .map(nameOf)
                .filter((_, j) => maskOf(args.rows[j], j) & (1 << i))
                .join(", ") ||
                t(
                  "Sin aplicaciones · perfil excluido",
                  "No apps · role excluded",
                )}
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
