import { Layers, Globe } from "lucide-react";
export default function Header({
  t,
  tab,
  nav,
  labels,
  unit,
  setMX,
  en,
  setEn,
}) {
  return (
    <header>
      <div className="wrap bar">
        <strong className="brand">
          <i>
            <Layers size={22} />
          </i>
          ShadowIT
        </strong>
        <nav>
          {labels.map((x, i) => (
            <button
              key={i}
              aria-current={tab === i ? "page" : undefined}
              className={tab === i ? "active" : ""}
              onClick={() => nav(i)}
            >
              {x}
            </button>
          ))}
        </nav>
        <div className="right">
          <select
            aria-label={t("Moneda", "Currency")}
            value={unit}
            onChange={(e) => setMX(e.target.value === "MXN")}
          >
            <option>USD</option>
            <option>MXN</option>
          </select>
          <Globe size={16} />
          <select
            aria-label={t("Idioma", "Language")}
            value={en ? "en" : "es"}
            onChange={(e) => setEn(e.target.value === "en")}
          >
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
    </header>
  );
}
