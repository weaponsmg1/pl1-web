import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8080);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".bmp": "image/bmp",
  ".ico": "image/x-icon",
  ".ini": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".wasm": "application/wasm",
  ".sak": "application/octet-stream",
  ".rlm": "application/octet-stream",
  ".fnt": "application/octet-stream",
  ".pal": "application/octet-stream",
  ".gme": "application/octet-stream"
};

function loadGameRoot() {
  const cfgPath = path.join(root, "local-game.json");
  if (!fs.existsSync(cfgPath)) return null;
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  if (!cfg.root || !fs.existsSync(cfg.root)) return null;
  return cfg.root;
}

const gameRoot = loadGameRoot();

function shouldIncludeGameFile(rel) {
  const lower = rel.toLowerCase();
  if (lower === "postal.ini") return true;
  if (lower.startsWith("res/") || lower.startsWith("title/")) {
    const base = path.basename(lower);
    if (base === "thumbs.db" || base === ".ds_store") return false;
    return true;
  }
  return false;
}

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-cache"
  });
  res.end(body);
}

function safeJoin(base, reqPath) {
  const decoded = decodeURIComponent(reqPath.split("?")[0]);
  const cleaned = decoded.replace(/^\/+/, "").replace(/\\/g, "/");
  const full = path.normalize(path.join(base, cleaned));
  const rel = path.relative(base, full);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return full;
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  if (url.startsWith("/game-index")) {
    if (!gameRoot) {
      send(res, 404, "local-game.json missing");
      return;
    }
    const files = [];
    let totalBytes = 0;
    const walk = (dir, base) => {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        const rel = (base ? base + "/" + name : name).replace(/\\/g, "/");
        const st = fs.statSync(full);
        if (st.isDirectory()) {
          const lower = rel.toLowerCase();
          if (base === "" && lower !== "res" && lower !== "title") continue;
          walk(full, rel);
        } else if (shouldIncludeGameFile(rel)) {
          files.push(rel);
          totalBytes += st.size;
        }
      }
    };
    walk(gameRoot, "");
    send(res, 200, JSON.stringify({ version: 1, count: files.length, bytes: totalBytes, files }), "application/json; charset=utf-8");
    return;
  }

  if (url.startsWith("/game/")) {
    if (!gameRoot) {
      send(res, 404, "local-game.json missing");
      return;
    }
    const filePath = safeJoin(gameRoot, url.slice("/game/".length));
    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      send(res, 404, "not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  let rel = url.split("?")[0];
  if (rel === "/") rel = "/index.html";
  const filePath = safeJoin(root, rel);
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    send(res, 404, "not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "0.0.0.0", () => {
  process.stdout.write("http://localhost:" + port + "\n");
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    if (!list) continue;
    for (const info of list) {
      if (info.family === "IPv4" && !info.internal) {
        process.stdout.write("http://" + info.address + ":" + port + "\n");
      }
    }
  }
});
