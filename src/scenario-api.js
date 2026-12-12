// La clave aleatoria identifica el navegador. Nunca se incluye en una URL.
export async function requestScenario(action, data = {}) {
  const key = "shadowit.scenarios.v1";
  let token = localStorage.getItem(key);
  if (!token) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(key, token);
  }
  const r = await fetch("/api/scenarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token, ...data }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
