import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = Number(process.env.PORT ?? "4173");
const OUT_DIR = path.resolve(process.cwd(), "out");

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

export default async function globalSetup() {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0] ?? "/";
    const decoded = decodeURIComponent(urlPath);
    const safePath = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
    let target = path.join(OUT_DIR, safePath);

    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, "index.html");
    } else if (!fs.existsSync(target) && !path.extname(target)) {
      const htmlCandidate = `${target}.html`;
      if (fs.existsSync(htmlCandidate)) target = htmlCandidate;
    }

    if (!target.startsWith(OUT_DIR) || !fs.existsSync(target)) {
      const notFound = path.join(OUT_DIR, "404.html");
      res.writeHead(404, {
        "Content-Type": "text/html; charset=utf-8",
        Connection: "close",
      });
      if (fs.existsSync(notFound)) {
        fs.createReadStream(notFound).pipe(res);
      } else {
        res.end("Not Found");
      }
      return;
    }

    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
      Connection: "close",
    });
    fs.createReadStream(target).pipe(res);
  });

  server.keepAliveTimeout = 0;
  await new Promise<void>((resolve) => {
    server.listen(PORT, "127.0.0.1", () => resolve());
  });

  return async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  };
}
