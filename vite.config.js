import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { handler } from "./server/index.mjs";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "shadowit",
      configureServer(server) {
        server.middlewares.use("/api/solve", async (req, res) => {
          let body = "";
          for await (const chunk of req) body += chunk;
          const r = await handler({
            httpMethod: req.method,
            path: "/api/solve",
            body,
          });
          res.writeHead(r.statusCode, r.headers);
          res.end(r.body);
        });
      },
      // Lambda recibe un paquete plano con los mismos módulos usados por la web.
      writeBundle() {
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
      output: { entryFileNames: "app.js", assetFileNames: "app[extname]" },
    },
  },
});
