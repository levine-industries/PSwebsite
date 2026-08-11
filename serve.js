/**
 * Zero-dependency static file server for local development.
 *
 *   node serve.js            → http://localhost:5173
 *   node serve.js 8080       → http://localhost:8080
 *   npm run dev              → same thing, via package.json
 *   npm run dev -- 8080      → pass a port through npm (note the --)
 *
 * If the port is taken — usually a server left running in another terminal —
 * it walks up to the next free one rather than exiting, so `npm run dev` twice
 * in a row gives you a second working server instead of a crash.
 *
 * Deliberately has no dependencies: there is nothing to install, and nothing
 * to keep up to date. This file is for local use only — GitHub Pages serves
 * the static files directly and never runs it.
 */

"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.argv[2] || process.env.PORT || 5173);
const ROOT = __dirname;

/* How far to walk up from PORT looking for a free one before giving up. Ten is
   past the point where the problem is a stray server and into something that
   wants a real look. */
const PORT_ATTEMPTS = 10;

/**
 * Rebuild index.html when its sources have changed.
 *
 * Checked on every HTML request rather than only at startup, so editing
 * content.js and hitting reload is the whole loop — no restart, no separate
 * build command. Two stat calls is cheap enough to do per request.
 *
 * build.js is re-required each time because Node caches modules, and a cached
 * content.js would keep serving the previous copy.
 */
function rebuildIfStale() {
  const out = path.join(ROOT, "index.html");
  const sources = [path.join(ROOT, "content.js"), path.join(ROOT, "template.html")];

  let newest = 0;
  for (const src of sources) {
    try {
      newest = Math.max(newest, fs.statSync(src).mtimeMs);
    } catch {
      return; // Sources missing: serve whatever index.html exists.
    }
  }

  let built = 0;
  try {
    built = fs.statSync(out).mtimeMs;
  } catch {
    /* No index.html yet — fall through and build it. */
  }

  if (built >= newest) return;

  try {
    for (const key of Object.keys(require.cache)) {
      if (key.endsWith("content.js") || key.endsWith("build.js")) {
        delete require.cache[key];
      }
    }
    require("./build.js");
  } catch (err) {
    // Report and keep serving: a typo in content.js should show up as a clear
    // message here, not as a dead server.
    console.error(`\n  build failed: ${err.message}\n`);
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};

const server = http.createServer((req, res) => {
  // WHATWG URL rather than the legacy url.parse(), which Node deprecated
  // specifically because its parsing quirks have security implications — and
  // this pathname is what the directory-escape check below relies on.
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }

  // A decoded NUL byte can truncate the path in lower-level calls.
  if (pathname.includes("\0")) {
    res.writeHead(400).end("Bad request");
    return;
  }

  if (pathname.endsWith("/")) pathname += "index.html";

  if (pathname.endsWith(".html")) rebuildIfStale();

  // Resolve, then confirm the result is still inside ROOT. Without this check
  // a crafted path like /../../secrets could escape the served directory.
  const filePath = path.join(ROOT, pathname);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // Missing images are expected before real assets are dropped in, so keep
      // the log quiet for those and note everything else.
      if (!/\.(jpe?g|png|webp|avif|gif)$/i.test(pathname)) {
        console.log(`  404  ${pathname}`);
      }
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>404</h1>");
      return;
    }

    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stat.size,
      // No caching in dev, so edits show up on reload without a hard refresh.
      "Cache-Control": "no-store"
    });

    fs.createReadStream(filePath)
      .on("error", () => res.destroy())
      .pipe(res);
  });
});

/* A dev server is long-lived, so the common way to hit EADDRINUSE is to still
   have one running in a terminal you forgot about. Exiting made `npm run dev`
   look broken and sent you off to run a bare `node serve.js 5174`, out of npm
   and away from the scripts. Walking to the next free port keeps the command
   that failed as the command that works. */
let port = PORT;

server.on("error", (err) => {
  if (err.code !== "EADDRINUSE") throw err;

  if (port - PORT < PORT_ATTEMPTS) {
    port += 1;
    console.log(`  Port ${port - 1} is in use — trying ${port}.`);
    server.listen(port);
    return;
  }

  console.error(
    `\n  Ports ${PORT} to ${port} are all in use.\n` +
      `  Pick one yourself: npm run dev -- 8080\n`
  );
  process.exit(1);
});

server.listen(port, () => {
  console.log(`\n  Photon Spear — serving ${ROOT}`);
  console.log(`  http://localhost:${port}\n`);
  if (port !== PORT) {
    console.log(`  (${PORT} was busy — something is already serving there.)\n`);
  }
  console.log("  Ctrl+C to stop.\n");
});
