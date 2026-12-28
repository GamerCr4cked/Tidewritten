import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://tidewritten.gcspace.xyz",
  output: "static",
  trailingSlash: "never",
  build: { format: "directory" },
  compressHTML: true,
  vite: { plugins: [tailwindcss()] }
});
