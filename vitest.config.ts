import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    maxWorkers: 2,
    testTimeout: 15000,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next", "out", "tests/e2e/**"],
  },
  resolve: {
    alias: {
      "@frontend": path.resolve(__dirname, "./src/frontend"),
      "@backend": path.resolve(__dirname, "./src/backend"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
