import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type UserConfig } from "vite";
import { siteUrl } from "./src/data/site.ts";

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * Puts the stylesheet inside each page, so the text paints from the HTML alone.
 * Preloading the font or the React chunk was measured on slow 4G and delayed that paint.
 */
function inlineStyles(route: string, html: string) {
  let inlined = 0;
  const page = html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g, (_, file: string) => {
    inlined++;
    return `<style>${readFileSync(path.join(root, "dist", file), "utf8")}</style>`;
  });
  if (inlined !== 1) throw new Error(`Expected one stylesheet in ${route}, found ${inlined}`);
  return page;
}

const config: UserConfig & {
  ssgOptions: { dirStyle: "nested"; onPageRendered: (route: string, html: string) => string };
} = {
  ssgOptions: {
    dirStyle: "nested",
    onPageRendered: inlineStyles,
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "site-seo-files",
      transformIndexHtml(html) {
        return html.replaceAll("%SITE_URL%", siteUrl);
      },
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        });
        const urls = ["/", "/ar/"];
        const alternates = urls
          .map(
            (path) => `  <url>
    <loc>${siteUrl}${path}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}/"/>
  </url>`,
          )
          .join("\n");
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${alternates}
</urlset>
`,
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(root, "./src"),
    },
  },
};

export default defineConfig(config);
