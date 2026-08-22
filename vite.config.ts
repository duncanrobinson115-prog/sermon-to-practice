import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative assets work both locally and under a GitHub Pages repository path.
  base: "./",
  build: {
    // This app must make no network requests at all; the preload polyfill
    // fetches sibling assets at startup, so switch it off.
    modulePreload: { polyfill: false },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
