import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Lets the worker's event loop turn before every test (#322).
    setupFiles: ["./vitest.setup.ts"],
  },
});
