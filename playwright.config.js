import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60000,
  workers: 3,
  reporter: "list",
  forbidOnly: true,
  use: { baseURL: "http://127.0.0.1:4173", actionTimeout: 4500 },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory dist",
    port: 4173,
    stderr: "ignore",
  },
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
});
