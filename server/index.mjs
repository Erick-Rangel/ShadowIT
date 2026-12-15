import { getFix } from "./fix.mjs";
import { readFileSync } from "node:fs";
import { solve } from "../shared/engine.mjs";
import { scenarioAPI, memoryStore } from "./scenarios.mjs";
let scenarios;
const assets = {
  "/report.js": ["report.js", "text/javascript"],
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
  if (method === "GET" && path === "/api/fix") {
    const fix = await getFix();
    return reply(fix ? 200 : 503, JSON.stringify(fix));
  }
  if (method === "GET" && path === "/favicon.ico") {
    return reply(
      200,
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#142d2b"/><path d="M5 12L16 6L27 12L16 18Z M5 17L16 23L27 17 M5 21L16 27L27 21" stroke="#c0ff7e" stroke-width="2" fill="none"/></svg>',
      "image/svg+xml",
    );
  }
  if (method === "GET" && Object.hasOwn(assets, path)) {
    let [file, type] = assets[path];
    return reply(
      200,
      readFileSync(new URL(file, import.meta.url), "utf8"),
      type,
    );
  }
  if (method === "POST" && path === "/api/scenarios") {
    if (!event.body || event.body.length > 16000) return reply(400, "{}");
    let input;
    try {
      input = JSON.parse(event.body);
    } catch {
      return reply(400, "{}");
    }
    try {
      const cloud = !!process.env.AWS_LAMBDA_FUNCTION_NAME;
      scenarios ??= scenarioAPI(
        cloud ? (await import("./aws-store.mjs")).awsStore : memoryStore(),
      );
      const [code, result] = await scenarios(input);
      return reply(code, JSON.stringify({ ...result, cloud }));
    } catch {
      return reply(503, "{}");
    }
  }
  if (
    method === "POST" &&
    path === "/api/solve" &&
    event.body?.length < 16000
  ) {
    try {
      return reply(200, JSON.stringify(solve(JSON.parse(event.body))));
    } catch {
      return reply(400, "{}");
    }
  }
  return reply(404, "{}");
}
