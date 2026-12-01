import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const rawPath = (req.url || "/").split("?")[0];
  const relPath = rawPath === "/" ? "index.html" : rawPath.replace(/^\/+/, "");
  const safePath = normalize(resolve(ROOT_DIR, relPath));

  const isInsideRoot = safePath === ROOT_DIR || safePath.startsWith(ROOT_DIR + sep);
  const hasHiddenSegment = relPath.split("/").some((segment) => segment.startsWith("."));

  if (!isInsideRoot || hasHiddenSegment) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(safePath);
    const ext = extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mutual NDA Creator running at http://127.0.0.1:${PORT}`);
});
