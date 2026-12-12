import { readFileSync } from "node:fs";
import { solve } from "../shared/engine.mjs";
const assets = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript"],
  "/app.css": ["app.css", "text/css"],
};
export async function handler(event) {
  const path = event.rawPath ?? event.path,
    method = event.requestContext?.http?.method ?? event.httpMethod;
  const reply = (statusCode, body, type = "application/json") => ({
    statusCode,
    body,
    headers: {
      "content-type": type,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy":
        "default-src 'self'; font-src data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    },
  });
  if (method === "GET" && Object.hasOwn(assets, path)) {
    let [file, type] = assets[path];
    return reply(
      200,
      readFileSync(new URL(file, import.meta.url), "utf8"),
      type,
    );
  }
  if (method === "POST" && path === "/api/solve" && event.body?.length < 4000) {
    try {
      return reply(200, JSON.stringify(solve(JSON.parse(event.body))));
    } catch {
      return reply(400, "{}");
    }
  }
  return reply(404, "{}");
}
