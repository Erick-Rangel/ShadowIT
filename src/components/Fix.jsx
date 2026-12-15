export default function Fix({ fix, rate, t }) {
  const { manual, date, status, reset } = fix;
  return (
    <span className="fixInfo" aria-live="polite">
      {manual ? (
        t("Tasa manual", "Manual rate")
      ) : (
        <>
          <a
            href="https://www.banxico.org.mx/tipcamb/tipCamMIAction.do?idioma=sp"
            target="_blank"
            rel="noreferrer"
          >
            FIX Banxico
          </a>{" "}
          · {date} · {rate.toFixed(4)} MXN/USD{" "}
          {status === "loading"
            ? t(" · Consultando…", " · Checking…")
            : status === "offline"
              ? t(
                  " · Sin conexión con Banxico. Último dato guardado.",
                  " · Banxico unavailable. Last saved rate.",
                )
              : ""}
        </>
      )}
      {(manual || status === "offline") && (
        <button type="button" onClick={reset}>
          {manual
            ? t("Usar FIX automático", "Use automatic FIX")
            : t("Reintentar", "Retry")}
        </button>
      )}
    </span>
  );
}
