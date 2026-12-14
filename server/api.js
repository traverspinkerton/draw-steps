import { illustrate } from "./local.js";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
const directory = join(homedir(), ".cache", "doodlepop");
let active = 0;
export function install(server) {
  server.middlewares.use("/api/illustrate", async (req, res) => {
    const send = (code, value) => {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(value));
    };
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json" ||
      req.headers["sec-fetch-site"] === "cross-site"
    )
      return send(400, {});
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1500) return send(413, {});
    }
    let request;
    try {
      request = JSON.parse(body);
    } catch {
      return send(400, {});
    }
    if (!request) return send(400, {});
    const { idea, level, detail, refresh } = request;
    if (
      typeof idea !== "string" ||
      idea.length > 160 ||
      !idea.trim() ||
      ![0, 1, 2].includes(level) ||
      typeof detail !== "boolean"
    )
      return send(400, {});
    const key = createHash("sha256")
      .update(JSON.stringify([idea.trim().toLowerCase(), level, detail]))
      .digest("hex");
    const file = join(directory, key + ".json");
    if (!refresh)
      try {
        return send(200, JSON.parse(await readFile(file, "utf8")));
      } catch {}
    if (active >= 2) return send(429, {});
    active++;
    const controller = new AbortController();
    res.on("close", () => controller.abort());
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(105000),
    ]);
    try {
      let lesson;
      for (let i = 0; i < 2; i++) {
        try {
          lesson = await illustrate(idea, level, detail, signal);
          break;
        } catch (e) {
          if (signal.aborted || i || e instanceof TypeError) throw e;
        }
      }
      if (!lesson.decline) {
        await mkdir(directory, { recursive: true, mode: 0o700 });
        await writeFile(file, JSON.stringify(lesson), { mode: 0o600 });
      }
      send(200, lesson);
    } catch {
      if (!res.destroyed) send(503, {});
    } finally {
      active--;
    }
  });
}
