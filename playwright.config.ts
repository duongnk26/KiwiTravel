import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 3,
  timeout: 60000,
  use: { baseURL: "http://localhost:5188" },
  projects: ["chromium", "webkit"].map((name) => ({
    name,
    use: { browserName: name as "chromium" | "webkit" },
  })),
  webServer: [
    {
      command: "npm run dev -- --bypass-lock --port 5188 --strictPort",
      url: "http://localhost:5188",
    },
    {
      command: "npm run preview -- --port 4188 --strictPort",
      url: "http://localhost:4188",
    },
  ],
});
