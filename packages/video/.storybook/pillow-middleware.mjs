import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { promises as fs, createReadStream } from "node:fs";
import os from "node:os";
import path from "node:path";

const execFileAsync = promisify(execFile);
const root = path.resolve(import.meta.dirname, "..");
const cache = path.join(os.tmpdir(), "oio-apex-pillow-storybook");
const supported = new Set(["lower-third", "caption-card", "event-date", "venue-tag", "chapter-marker", "travel-map"]);
const inFlight = new Map();

const readBody = (req) => new Promise((resolve, reject) => {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 65536) reject(new Error("props too large"));
  });
  req.on("end", () => {
    try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
  });
  req.on("error", reject);
});

const sendJson = (res, code, data) => {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
};

export const pillowMiddlewarePlugin = () => ({
  name: "apex-pillow-preview",
  configureServer(server) {
    server.middlewares.use("/pillow-render", async (req, res) => {
      if (req.method !== "POST") return sendJson(res, 405, { error: "POST required" });
      try {
        const { component, props, width, height } = await readBody(req);
        if (!supported.has(component) || !props || typeof props !== "object" ||
            !Number.isInteger(width) || !Number.isInteger(height) ||
            width < 100 || height < 100 || width > 3840 || height > 3840) {
          return sendJson(res, 400, { error: "Unsupported component or frame" });
        }
        const rendererMtime = (await fs.stat(path.join(root, "pillow/render.py"))).mtimeMs;
        const hash = createHash("sha256").update(JSON.stringify({ component, props, width, height, rendererMtime })).digest("hex");
        await fs.mkdir(cache, { recursive: true });
        const propsPath = path.join(cache, `${hash}.json`);
        const output = path.join(cache, `${hash}.mp4`);
        if (!inFlight.has(hash)) {
          const job = (async () => {
            try {
              await fs.access(output);
            } catch {
              await fs.writeFile(propsPath, JSON.stringify(props));
              await execFileAsync(process.env.UV_BIN || "uv", ["run", "--script",
                path.join(root, "pillow/render.py"), "--component", component,
                "--props", propsPath, "--output", output,
                "--width", String(width), "--height", String(height), "--preview"],
              { cwd: root, timeout: 120000 });
            }
          })().finally(() => inFlight.delete(hash));
          inFlight.set(hash, job);
        }
        await inFlight.get(hash);
        return sendJson(res, 200, { engine: "Pillow", video: `/pillow-media/${hash}.mp4`,
          poster: `/pillow-media/${hash}.poster.png` });
      } catch (error) {
        return sendJson(res, 500, { error: String(error.message || error) });
      }
    });
    server.middlewares.use("/pillow-media", async (req, res) => {
      const name = decodeURIComponent(req.url.slice(1));
      if (!/^[a-f0-9]{64}\.(mp4|poster\.png)$/.test(name)) {
        res.statusCode = 404; res.end(); return;
      }
      const file = path.join(cache, name);
      try {
        const stat = await fs.stat(file);
        res.setHeader("Content-Type", name.endsWith(".mp4") ? "video/mp4" : "image/png");
        res.setHeader("Content-Length", stat.size);
        createReadStream(file).pipe(res);
      } catch {
        res.statusCode = 404; res.end();
      }
    });
  },
});
