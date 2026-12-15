import { useEffect, useState } from "react";
export function useCurrency() {
  const [mx, setMX] = useState(false);
  const [manual, setManual] = useState(sessionStorage.manualFX || null);
  // Último dato comprobado al publicar, solo para contingencias sin red.
  const [quote, setQuote] = useState(() => {
    try {
      const q = JSON.parse(localStorage.banxicoFix);
      if (q?.rate > 0 && q.rate <= 1000 && typeof q.date === "string") return q;
    } catch {}
    return { date: "2026-12-14", rate: 19.8735 };
  });
  const [status, setStatus] = useState("loading");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!mx || manual !== null) return;
    let active = true;
    const controller = new AbortController();
    async function update() {
      setStatus("loading");
      try {
        const res = await fetch("/api/fix", {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(8000),
          ]),
        });
        if (!res.ok) throw Error();
        const q = await res.json();
        if (!active) return;
        if (!(q.rate > 0 && q.rate <= 1000) || !q.date || q.date < quote.date)
          throw Error();
        setQuote(q);
        setStatus(q.offline ? "offline" : "ready");
        localStorage.banxicoFix = JSON.stringify(q);
      } catch {
        if (active) setStatus("offline");
      }
    }
    update();
    const timer = setInterval(() => retry((n) => n + 1), 1800000);
    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [mx, manual, attempt]);
  const fx = manual ?? quote.rate.toFixed(4);
  const rate = Number(fx) > 0 && Number(fx) <= 1000 ? Number(fx) : quote.rate;
  const setFx = (v) => {
    setManual(v);
    if (+v > 0 && +v <= 1000) sessionStorage.manualFX = v;
  };
  const fix = {
    date: quote.date,
    status,
    manual: manual !== null,
    reset: () => {
      sessionStorage.removeItem("manualFX");
      setManual(null);
      retry((n) => n + 1);
    },
  };
  const unit = mx ? "MXN" : "USD";
  // Los importes se convierten solo para mostrar y exportar. El optimizador conserva USD.
  const convert = (n) => (mx ? Number((n * rate).toFixed(2)) : n);
  const money = (n) =>
    "$" +
    convert(n).toLocaleString("en-US", {
      minimumFractionDigits: Number.isInteger(convert(n)) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  return { fix, mx, setMX, fx, setFx, rate, unit, money, convert };
}
