import type { APIRoute } from "astro";
import { routes } from "../config/routes";
import { canonical } from "../config/url";
export const GET: APIRoute = () => {
  const urls = Object.values(routes)
    .map((r) => `  <url><loc>${canonical(r.path)}</loc><changefreq>weekly</changefreq><priority>${r.path === "/" ? "1.0" : "0.7"}</priority></url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
