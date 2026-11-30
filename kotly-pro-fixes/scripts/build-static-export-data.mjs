#!/usr/bin/env node
/**
 * Generates the static data files the R26c export ships as plain JSON/XML:
 * robots.txt, category-index.json, modeli/catalog-data.json,
 * modeli/model-search-index.json, modeli/brand-nav.json and the four sitemaps.
 *
 *   KOTLY_APP_ROOT=/path/to/app node --experimental-strip-types scripts/build-static-export-data.mjs
 *
 * Run from the app root (where src/ and public/ live). Writes into public/.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { register } from "node:module";

const root = process.env.KOTLY_APP_ROOT || new URL("..", import.meta.url).pathname;
process.env.KOTLY_APP_ROOT = root;
register("./ts-alias-loader.mjs", import.meta.url);

const { SITE_ORIGIN } = await import("@/data/catalog");
const { manufacturers } = await import("@/data/manufacturers");
const mc = await import("@/data/model-catalog");

const pub = join(root, "public");
const modelDir = join(pub, "modeli");
mkdirSync(modelDir, { recursive: true });

function write(rel, text) {
  writeFileSync(join(pub, rel), text);
  console.log(`wrote public/${rel} (${Buffer.byteLength(text)} bytes)`);
}

const robots = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /api/",
  `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
  "",
  `Sitemap: ${SITE_ORIGIN}/sitemap-modeli.xml`,
  `Sitemap: ${SITE_ORIGIN}/sitemap-marki.xml`,
  `Sitemap: ${SITE_ORIGIN}/sitemap-strany.xml`,
  "",
].join("\n");
write("robots.txt", robots);

const categoryIndex = mc.categoryIndex();
write("category-index.json", JSON.stringify(categoryIndex));

const rows = mc.modelRows();
write("modeli/catalog-data.json", JSON.stringify(rows));
write("modeli/model-search-index.json", JSON.stringify(mc.modelSearchIndex()));
write("modeli/brand-nav.json", JSON.stringify(mc.brandNav()));

function urlset(urls) {
  const body = urls.map((url) => `<url><loc>${SITE_ORIGIN}${url}</loc></url>`).join("");
  return `<?xml version='1.0' encoding='utf-8'?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

const published = manufacturers.filter((item) => item.published);
const mainUrls = [
  "/",
  "/kotelnaya/",
  "/manufacturers-catalog/",
  "/o-proekte/",
  "/contact/",
  "/modeli/",
  "/strany/",
  ...published.map((item) => `/manufacturers/${item.slug}/`),
];
write("sitemap.xml", urlset(mainUrls));
write("sitemap-modeli.xml", urlset(rows.map((row) => row.url)));
write("sitemap-marki.xml", urlset(mc.brandNav().map((item) => `/modeli/marki/${item.slug}/`)));
write("sitemap-strany.xml", urlset(["/strany/", ...mc.countriesWithBrands().map((item) => `/strany/${item.code}/`)]));

console.log(
  `brands=${published.length} catalogIndex=${categoryIndex.length} modelRows=${rows.length} searchIndex=${mc.modelSearchIndex().length} countries=${mc.countriesWithBrands().length}`,
);
