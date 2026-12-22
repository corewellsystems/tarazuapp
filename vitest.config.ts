import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // "server-only" stops server code reaching the browser. Tests are not a browser.
      "server-only": path("./tests/empty.ts"),
    },
  },
  test: {
    // The database tests talk to Neon over the internet.
    testTimeout: 90_000,
    hookTimeout: 120_000,
  },
});
