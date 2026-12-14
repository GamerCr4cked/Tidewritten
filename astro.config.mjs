import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://tidewritten.gcr4cked.dpdns.org",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  compressHTML: true,
  vite: { plugins: [tailwindcss()] }
});
