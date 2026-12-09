import { defineConfig } from "vitest/config";

// base "./" lets the built site run from any folder, including GitHub Pages project sites.
export default defineConfig({
  base: "./",
  test: {
    globals: true,
    environment: "node",
  },
});
