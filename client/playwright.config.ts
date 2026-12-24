import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3005",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npx tsx tests/e2e/startTestBackend.ts",
      cwd: "../server",
      port: 4005,
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      command: "NEXT_PUBLIC_API_URL=http://127.0.0.1:4005 npm run dev -- -p 3005",
      cwd: ".",
      port: 3005,
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
});
