import { defineConfig } from "@playwright/test";
import process from "node:process";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:4321";
const remote = Boolean(process.env.BASE_URL);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL,
    browserName: "chromium",
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },
  webServer: remote ? undefined : {
    command: "npm run preview -- --host 127.0.0.1",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30000
  }
});
