import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const playwright = require("@playwright/test");
const outDir = process.env.RUNLOOM_BROWSER_COVERAGE;

export const expect = playwright.expect;
export const defineConfig = playwright.defineConfig;
export const devices = playwright.devices;
export const chromium = playwright.chromium;
export const firefox = playwright.firefox;
export const webkit = playwright.webkit;
export const request = playwright.request;

export const test = playwright.test.extend({
  runloomCoverage: [
    async ({ page }, use, testInfo) => {
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      try {
        await use();
      } finally {
        const entries = await page.coverage.stopJSCoverage();
        if (outDir) {
          fs.mkdirSync(outDir, { recursive: true });
          const name = `${testInfo.workerIndex}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`;
          fs.writeFileSync(path.join(outDir, name), JSON.stringify(entries));
        }
      }
    },
    { auto: true },
  ],
});
