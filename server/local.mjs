import http from "node:http";
import { handler } from "../dist/index.mjs";
http
  .createServer(async (req, res) => {
    let body = "";
    for await (const b of req) body += b;
    const r = await handler({
      path: req.url.split("?")[0],
      httpMethod: req.method,
      body,
    });
    res.writeHead(r.statusCode, r.headers);
    res.end(r.body);
  })
  .listen(Number(process.env.PORT) || 4173, "127.0.0.1");
