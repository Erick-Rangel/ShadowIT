import { build } from "esbuild";
import { copyFileSync, writeFileSync } from "node:fs";
await build({
  entryPoints: ["app.jsx"],
  outdir: "dist",
  bundle: true,
  minify: true,
  loader: { ".woff2": "dataurl" },
});
for (const f of ["engine.mjs", "index.mjs"]) copyFileSync(f, "dist/" + f);
writeFileSync(
  "dist/index.html",
  '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ShadowIT</title><link rel="stylesheet" href="/app.css"><div id="root"></div><script src="/app.js"></script></html>',
);
