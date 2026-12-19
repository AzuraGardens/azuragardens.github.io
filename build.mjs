// Générateur statique minimaliste — aucune dépendance (Node 18+).
// Usage : node build.mjs  →  produit le site final dans ./dist
import { readFile, writeFile, readdir, mkdir, cp, rm } from "node:fs/promises";
import { join } from "node:path";

const root = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const src = join(root, "src");
const dist = join(root, "dist");
const BUILD_ID = Date.now().toString(36); // casse le cache navigateur à chaque mise en ligne
const site = JSON.parse(await readFile(join(src, "site.json"), "utf8"));
// L'adresse publique peut être imposée au build (GitHub Actions la fournit automatiquement)
if (process.env.SITE_URL) site.url = process.env.SITE_URL.replace(/\/$/, "");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(join(root, "public"), dist, { recursive: true });

const partials = {};
for (const f of await readdir(join(src, "partials"))) {
  partials[f.replace(/\.html$/, "")] = await readFile(join(src, "partials", f), "utf8");
}

const FRONT = /^<!--\s*(\{[\s\S]*?\})\s*-->\s*/;
const pages = (await readdir(join(src, "pages"))).filter((f) => f.endsWith(".html"));
const sitemap = [];

for (const file of pages) {
  let body = await readFile(join(src, "pages", file), "utf8");
  const m = body.match(FRONT);
  const meta = m ? JSON.parse(m[1]) : {};
  if (m) body = body.slice(m[0].length);
  const slug = file === "index.html" ? "" : file;
  const vars = {
    ...site,
    bodyClass: "",
    ...meta,
    page: file,
    canonical: site.url.replace(/\/$/, "") + "/" + slug,
    year: new Date().getFullYear(),
    image: meta.image || "assets/img/og-image.jpg",
  };

  const render = (tpl, depth = 0) =>
    tpl
      .replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => (depth > 5 ? "" : render(partials[n] ?? "", depth + 1)))
      .replace(/\{\{nav:([\w-]+)\}\}/g, (_, n) => (meta.nav === n ? 'aria-current="page"' : ""))
      .replace(/\{\{if:([\w-]+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, k, inner) => (vars[k] ? inner : ""))
      .replace(/\{\{([\w-]+)\}\}/g, (_, k) => (k in vars ? String(vars[k]) : `{{${k}}}`));

  const html = render(partials.layout.replace("{{content}}", body)).replace(
    /(assets\/(?:css\/style\.css|js\/main\.js))/g,
    `$1?v=${BUILD_ID}`
  );
  await writeFile(join(dist, file), html);
  if (!meta.noindex) sitemap.push(vars.canonical);
  console.log("✓", file);
}

await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.url.replace(/\/$/, "")}/sitemap.xml\n`);
if (site.customDomain) await writeFile(join(dist, "CNAME"), site.customDomain + "\n");
await writeFile(join(dist, ".nojekyll"), "");
console.log(`\nSite généré dans dist/ (${pages.length} pages)`);
