export const source =
  "https://www.banxico.org.mx/tipcamb/tipCamMIAction.do?idioma=sp";
// La primera columna numérica es FIX. Nunca usar DOF o pagos en su lugar.
export function parseFix(html) {
  const rows = html.replace(/<!--[\s\S]*?-->/g, "").split(/<tr\b/i);
  const head = rows.findIndex((r) => /\bFIX\b/.test(r) && /DOF/i.test(r));
  if (head < 0) throw Error("header");
  let best;
  for (const row of rows.slice(head + 1)) {
    const cells = Array.from(
      row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi),
      (m) => m[1].trim(),
    );
    const match = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(cells[0]);
    if (!match || !/^\d{1,3}\.\d{4}$/.test(cells[1]) || Number(cells[1]) <= 0)
      continue;
    const date = [match[3], match[2], match[1]].join("-");
    if (
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      Date.parse(date) > Date.now()
    )
      continue;
    if (!best || date > best.date) best = { date, rate: Number(cells[1]) };
  }
  if (!best) throw Error("FIX");
  return best;
}
let cached,
  expires = 0,
  pending;
export async function getFix() {
  if (Date.now() < expires) return cached;
  if (!pending)
    pending = (async () => {
      try {
        const res = await fetch(source, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw Error("Banxico");
        const quote = parseFix(await res.text());
        if (cached && quote.date < cached.date) throw Error("stale");
        cached = { ...quote, offline: false };
        expires = Date.now() + 1800000;
      } catch {
        cached = cached ? { ...cached, offline: true } : null;
        expires = Date.now() + 60000;
      } finally {
        pending = null;
      }
      return cached;
    })();
  return pending;
}
