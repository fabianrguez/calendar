import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@fabianrguez/calendar-core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)) } },
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    rollupOptions: {
      output: { banner: '"use client";' }, external: [/^react($|\/)/, /^react-dom($|\/)/, /^@fabianrguez\/calendar-/, "tailwind-merge"] },
  },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test-setup.ts"] },
});
