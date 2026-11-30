#!/usr/bin/env node
/**
 * Prerenders the whole app to static HTML for shared hosting (REG.RU, Apache+PHP),
 * the same shape as the R26c export: <out>/<path>/index.html + hashed /assets + JSON/sitemaps.
 *
 * Requires a PRODUCTION server on loopback (serves the nitro build, HTML references /assets/*):
 *   npm run build
 *   node scripts/with-app-env.mjs vite preview --host 127.0.0.1 --port 8081 &
 *   KOTLY_APP_ROOT=$PWD KOTLY_BASE=http://127.0.0.1:8081 \
 *     node --experimental-strip-types scripts/build-static-site.mjs
 *
 * Env: KOTLY_STATIC_OUT (default <root>/dist-static), KOTLY_CONCURRENCY (default 12).
 * Exits non-zero if any page failed.
 */
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { register } from "node:module";

const root = process.env.KOTLY_APP_ROOT || new URL("..", import.meta.url).pathname;
process.env.KOTLY_APP_ROOT = root;
register("./ts-alias-loader.mjs", import.meta.url);

const base = (process.env.KOTLY_BASE || "http://127.0.0.1:8081").replace(/\/+$/, "");
const out = process.env.KOTLY_STATIC_OUT || join(root, "dist-static");
const concurrency = Math.max(1, Number(process.env.KOTLY_CONCURRENCY || 12));

const { manufacturers } = await import("@/data/manufacturers");
const mc = await import("@/data/model-catalog");

// Client build (hashed /assets/*) + public/ come from the nitro output; fall back to public/ only.
const staticSrc = join(root, ".vercel/output/static");
if (existsSync(staticSrc)) cpSync(staticSrc, out, { recursive: true });
else cpSync(join(root, "public"), out, { recursive: true });

// URL list: static routes, every published brand (app path; flat canonical path is written from the same HTML),
// every model row, every brand pagination page, every country page.
const STATIC_ROUTE_SLUGS = new Set([
  "", "modeli", "manufacturers-catalog", "contact", "kotelnaya", "kalkulyatory", "o-proekte", "politika", "soglasie", "strany",
]);
const urls = new Set(["/", "/modeli/", "/manufacturers-catalog/", "/contact/", "/kotelnaya/", "/kalkulyatory/", "/o-proekte/", "/politika/", "/soglasie/", "/strany/"]);
for (const m of manufacturers) {
  if (!m.published) continue;
  urls.add(`/manufacturers/${m.slug}/`);
}
for (const row of mc.modelRows()) urls.add(row.url);
for (const b of mc.brandNav()) urls.add(`/modeli/marki/${b.slug}/`);
for (const c of mc.countriesWithBrands()) urls.add(`/strany/${c.code.toLowerCase()}/`);

const list = [...urls];
console.log(`static-site: prerender ${list.length} urls from ${base} -> ${out}`);

function fileFor(url) {
  const p = url.replace(/^\/+/, "");
  return join(out, p === "" ? "index.html" : p.endsWith("/") ? `${p}index.html` : p);
}

let done = 0;
let failed = 0;
const queue = [...list];
await Promise.all(
  Array.from({ length: Math.min(concurrency, list.length) }, async () => {
    while (queue.length) {
      const url = queue.pop();
      try {
        const res = await fetch(base + url, {
          headers: { "user-agent": "kotly-static-export/1.0 (ssr-prerender)" },
        });
        const html = await res.text();
        if (res.status !== 200 || !(html.includes("<!doctype") || html.includes("<html"))) {
          failed++;
          console.error(`FAIL ${res.status} ${url}`);
          continue;
        }
        const file = fileFor(url);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
        if (url.startsWith("/manufacturers/")) {
          const slug = url.slice("/manufacturers/".length).replace(/\/$/, "");
          if (!STATIC_ROUTE_SLUGS.has(slug)) {
            const flat = fileFor(`/${slug}/`);
            mkdirSync(dirname(flat), { recursive: true });
            writeFileSync(flat, html);
          }
        }
      } catch (err) {
        failed++;
        console.error(`ERR ${url}: ${err.message}`);
      }
      done++;
      if (done % 500 === 0) console.log(`  ${done}/${list.length} (failed=${failed})`);
    }
  }),
);
console.log(`static-site: done ${done}/${list.length}, failed=${failed}, out=${out}`);
if (failed > 0) process.exitCode = 1;
