import http from "http";
import { todos } from "./data.js";

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(`
      <!DOCTYPE html>
      <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Node.js Server — Козак Максим (КН-310)</title>
        <style>
          body { font-family: Georgia, serif; background: #f6f2eb; color: #1c1917; margin: 48px 20px; display: flex; justify-content: center; }
          .sheet { background: #fff; max-width: 560px; width: 100%; padding: 32px; border-radius: 14px; border: 1.5px solid #e5ddd2; box-shadow: 6px 6px 0 #efe9df; }
          .kicker { font-family: monospace; font-size: 12px; color: #c84b31; text-transform: uppercase; letter-spacing: 0.08em; }
          h1 { margin: 8px 0 12px; font-size: 26px; }
          p { font-family: -apple-system, sans-serif; color: #57534e; line-height: 1.6; }
          .route { display: inline-block; margin-top: 12px; padding: 10px 14px; background: #1c1917; color: #f6f2eb; border-radius: 8px; font-family: monospace; text-decoration: none; }
          .route:hover { background: #c84b31; }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="kicker">Лабораторна робота №10 · Node.js HTTP</div>
          <h1>Сервер на Node.js працює!</h1>
          <p>Студент: <strong>Козак Максим</strong> · Група: <strong>КН-310</strong> (ID #12)</p>
          <a class="route" href="/api/v1/todoItem">GET /api/v1/todoItem →</a>
        </div>
      </body>
      </html>
    `);
  } else if (req.url === "/api/v1/todoItem" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(JSON.stringify(todos));
  } else {
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ message: "Маршрут не знайдено" }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Сервер запущено: http://0.0.0.0:${PORT}`);
});
