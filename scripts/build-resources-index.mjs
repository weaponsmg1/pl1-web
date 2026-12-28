import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const resourcesDir = path.join(root, "resources");
const outPath = path.join(resourcesDir, "index.json");
const MAX_SINGLE_BYTES = 50 * 1024 * 1024; // 50 MB chunk size (well under GitHub 100 MB limit)

if (!fs.existsSync(resourcesDir) || !fs.statSync(resourcesDir).isDirectory()) {
  process.stderr.write("resources directory not found\n");
  process.exit(1);
}

// Pass 1: split any file > 50 MB into .part0, .part1, ... and remove the oversized original
function splitOversized(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      splitOversized(full);
    } else if (entry.isFile() && !/\.part\d+$/.test(entry.name)) {
      const stat = fs.statSync(full);
      if (stat.size > MAX_SINGLE_BYTES) {
        const fd = fs.openSync(full, "r");
        let partIdx = 0;
        let offset = 0;
        while (offset < stat.size) {
          const len = Math.min(MAX_SINGLE_BYTES, stat.size - offset);
          const buf = Buffer.allocUnsafe(len);
          fs.readSync(fd, buf, 0, len, offset);
          fs.writeFileSync(full + ".part" + partIdx, buf);
          offset += len;
          partIdx++;
        }
        fs.closeSync(fd);
        fs.unlinkSync(full);
        process.stdout.write(`Split ${path.relative(resourcesDir, full)} (${Math.round(stat.size / 1048576)} MB) into ${partIdx} parts\n`);
      }
    }
  }
}

splitOversized(resourcesDir);

const files = [];
const chunks = {};
let totalBytes = 0;

function walk(dir, base) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = (base ? base + "/" + entry.name : entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      walk(full, rel);
    } else if (entry.isFile()) {
      const lowerName = entry.name.toLowerCase();
      if (rel === "index.json" || lowerName === "thumbs.db" || lowerName === ".ds_store") continue;
      const stat = fs.statSync(full);
      totalBytes += stat.size;
      const m = rel.match(/^(.*)\.part(\d+)$/);
      if (m) {
        const target = m[1];
        const idx = Number(m[2]);
        if (!chunks[target]) chunks[target] = [];
        chunks[target][idx] = rel;
      } else {
        files.push(rel);
      }
    }
  }
}

walk(resourcesDir, "");

const payload = {
  version: 2,
  count: files.length + Object.keys(chunks).length,
  bytes: totalBytes,
  files,
  chunks
};

fs.writeFileSync(outPath, JSON.stringify(payload), "utf8");
process.stdout.write(`Indexed ${files.length} files + ${Object.keys(chunks).length} chunked file(s) (${Math.round(totalBytes / 1048576)} MB) -> resources/index.json\n`);
