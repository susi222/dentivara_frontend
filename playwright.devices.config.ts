// Runs the browser tests as a real iPhone (Safari/WebKit, touch) and Android phone (Chrome):
//   npx playwright test --config=playwright.devices.config.ts
// Needs the Safari engine once: npx playwright install webkit. Safari cannot Tab to links, so
// the "skip link" test fails there; phones have no Tab key.
import { devices } from "@playwright/test";
import base from "./playwright.config";

export default {
  ...base,
  projects: [
    {
      name: "iphone",
      use: { ...devices["iPhone 15"] },
      metadata: { device: "iPhone 15 (Safari)" },
    },
    {
      name: "android",
      use: { ...devices["Pixel 7"] },
      metadata: { device: "Pixel 7 (Chrome)" },
    },
  ],
};
