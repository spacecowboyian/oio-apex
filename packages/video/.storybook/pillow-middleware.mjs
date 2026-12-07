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
const queue = [];
let active = 0;
const MAX_ACTIVE = 1;

const fingerprint = async (input, platePath) => {
  const hash = createHash("sha256").update(JSON.stringify(input));
  for (const file of ["pillow/render.py", "pillow/spring-curves.json",
    "../tokens/tokens.json", "../tokens/fonts/HelveticaNeue-Bold.ttf"]) {
    hash.update(file);
    hash.update(await fs.readFile(path.resolve(root, file)));
  }
  if (platePath) hash.update(await fs.readFile(platePath));
  return hash.digest("hex");
};

const pump = () => {
  while (active < MAX_ACTIVE && queue.length) {
    const job = queue.shift();
    if (job.waiters === 0) {
      if (inFlight.get(job.hash) === job) inFlight.delete(job.hash);
      job.reject(new Error("Preview request cancelled"));
      continue;
    }
    active++;
    job.controller = new AbortController();
    (async () => {
      const temporary = await fs.mkdtemp(path.join(cache, `${job.hash}-`));
      const propsPath = path.join(temporary, "props.json");
      const rendered = path.join(temporary, "render.mp4");
      try {
        await fs.writeFile(propsPath, JSON.stringify(job.props));
        await execFileAsync(process.env.UV_BIN || "uv", ["run", "--script",
          path.join(root, "pillow/render.py"), "--component", job.component,
          "--props", propsPath, "--output", rendered,
          "--width", String(job.width), "--height", String(job.height), "--preview",
          ...(job.platePath ? ["--preview-plate", job.platePath] : [])],
        { cwd: root, timeout: 120000, signal: job.controller.signal });
        if (job.waiters === 0) throw new Error("Preview request cancelled");
        await fs.rename(path.join(temporary, "render.poster.png"), `${job.output.slice(0, -4)}.poster.png`);
        await fs.rename(rendered, job.output); // MP4 is the cache-ready marker.
      } finally {
        await fs.rm(temporary, { recursive: true, force: true });
      }
    })().then(job.resolve, job.reject).finally(() => {
      active--;
      if (inFlight.get(job.hash) === job) inFlight.delete(job.hash);
      pump();
    });
  }
};

const renderJob = (hash, component, props, width, height, output, platePath) => {
  let job = inFlight.get(hash);
  if (!job) {
    job = { hash, component, props, width, height, output, platePath, waiters: 0, controller: null };
    job.promise = new Promise((resolve, reject) => { job.resolve = resolve; job.reject = reject; });
    inFlight.set(hash, job);
    queue.push(job);
  }
  job.waiters++;
  pump();
  return job;
};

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
        const { component, props, width, height, plate } = await readBody(req);
        if (!supported.has(component) || !props || typeof props !== "object" ||
            !Number.isInteger(width) || !Number.isInteger(height) ||
            width < 100 || height < 100 || width > 3840 || height > 3840 ||
            (plate && (component !== "caption-card" ||
              !((plate === "vertical" && width === 1080 && height === 1920) ||
                (plate === "horizontal" && width === 1920 && height === 1080))))) {
          return sendJson(res, 400, { error: "Unsupported component or frame" });
        }
        const platePath = plate ? path.join(root, "public/pillow", `caption-${plate}.clean.mp4`) : null;
        const hash = await fingerprint({ component, props, width, height, plate }, platePath);
        await fs.mkdir(cache, { recursive: true });
        const output = path.join(cache, `${hash}.mp4`);
        try {
          await fs.access(output);
        } catch {
          if (res.destroyed) return;
          const job = renderJob(hash, component, props, width, height, output, platePath);
          const disconnect = () => {
            if (res.writableEnded) return;
            job.waiters--;
            if (job.waiters === 0) {
              if (inFlight.get(hash) === job) inFlight.delete(hash);
              job.controller?.abort();
            }
          };
          res.once("close", disconnect);
          try { await job.promise; } finally {
            res.off("close", disconnect);
            if (!res.destroyed) job.waiters--;
          }
        }
        if (res.destroyed) return;
        return sendJson(res, 200, { engine: "Pillow", video: `/pillow-media/${hash}.mp4`,
          poster: `/pillow-media/${hash}.poster.png` });
      } catch (error) {
        if (res.destroyed) return;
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
