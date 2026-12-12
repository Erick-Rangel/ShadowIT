import { useEffect, useState } from "react";
export function useCurrency() {
  const [mx, setMX] = useState(localStorage.currency === "MXN"),
    [fx, setFx] = useState(localStorage.fx || "18");
  const rate = Number(fx) > 0 && Number(fx) <= 1000 ? Number(fx) : 18;
  const unit = mx ? "MXN" : "USD";
  useEffect(() => {
    localStorage.currency = unit;
    localStorage.fx = String(rate);
  }, [unit, rate]);
  // Los importes se convierten solo para mostrar y exportar. El optimizador conserva USD.
  const convert = (n) => (mx ? Number((n * rate).toFixed(2)) : n);
  const money = (n) =>
    "$" +
    convert(n).toLocaleString("en-US", {
      minimumFractionDigits: Number.isInteger(convert(n)) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  return { mx, setMX, fx, setFx, rate, unit, money, convert };
}
