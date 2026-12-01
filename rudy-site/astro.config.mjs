// @ts-check
import { defineConfig } from "astro/config";

// BASE: زیرمسیر میزبانی. برای دامنه rudy.chat مقدار "/" قرار دهید.
const base = process.env.BASE ?? "/rudy";

export default defineConfig({
  site: "https://rudy.chat",
  base,
  outDir: process.env.OUT_DIR ?? "../rudy",
  trailingSlash: "always",
  build: {
    format: "directory",
    // پوشه بدون «_» تا در میزبانی Jekyll/GitHub Pages نادیده گرفته نشود
    assets: "static",
    inlineStylesheets: "auto",
  },
  image: {
    service: { entrypoint: "astro/assets/services/sharp" },
  },
  devToolbar: { enabled: false },
});
