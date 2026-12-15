import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "shadowit",
      configureServer(server) {
        server.middlewares.use("/api", async (req, res) => {
          let body = "";
          for await (const chunk of req) body += chunk;
          const { handler } = await import(
            pathToFileURL("server/index.mjs").href
          );
          const r = await handler({
            httpMethod: req.method,
            path: "/api" + req.url.split("?")[0],
            body,
          });
          res.writeHead(r.statusCode, r.headers);
          res.end(r.body);
        });
      },
      // Lambda recibe un paquete plano con los mismos módulos usados por la web.
      writeBundle() {
        for (const module of ["aws-store", "scenarios", "fix"]) {
          writeFileSync(
            "dist/" + module + ".mjs",
            readFileSync("server/" + module + ".mjs", "utf8")
              .replace("../shared/actions.mjs", "./actions.mjs")
              .replace("../shared/prices.mjs", "./prices.mjs")
              .replace("../shared/engine.mjs", "./engine.mjs"),
          );
        }
        copyFileSync("shared/actions.mjs", "dist/actions.mjs");
        copyFileSync("shared/prices.mjs", "dist/prices.mjs");
        copyFileSync("shared/optimizer.mjs", "dist/optimizer.mjs");
        copyFileSync("shared/engine.mjs", "dist/engine.mjs");
        writeFileSync(
          "dist/index.mjs",
          readFileSync("server/index.mjs", "utf8").replace(
            "../shared/engine.mjs",
            "./engine.mjs",
          ),
        );
      },
    },
  ],
  build: {
    assetsInlineLimit: 100000,
    rollupOptions: {
      output: {
        chunkFileNames: "[name].js",
        entryFileNames: "app.js",
        assetFileNames: "app[extname]",
      },
    },
  },
});
