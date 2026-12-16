import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import "./render.mjs";
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  if (!["/", "/preview.html"].includes(req.url)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(readFileSync("preview.html"));
}).listen(port, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port + "/"),
);
