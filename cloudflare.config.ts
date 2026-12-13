import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "tidewritten-migration-preview",
    compatibilityDate: "2026-12-13",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page"
    }
  }
});
