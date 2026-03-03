import { defineConfig } from "tsdown";

const shared = {
  format: "iife" as const,
  platform: "browser" as const,
  outDir: "dist",
  deps: {
    alwaysBundle: [/.*/],
  },
};

export default defineConfig([
  {
    entry: ["src/content-scripts/chatgpt.ts"],
    clean: true,
    ...shared,
  },
  {
    entry: ["src/content-scripts/claude.ts"],
    ...shared,
  },
  {
    entry: ["src/popup/popup.ts"],
    ...shared,
  },
]);
