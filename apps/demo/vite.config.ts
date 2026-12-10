import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@fabianrguez/calendar-core": fileURLToPath(new URL("../../packages/core/src/index.ts", import.meta.url)), "@fabianrguez/calendar-react": fileURLToPath(new URL("../../packages/react/src/index.ts", import.meta.url)) } },
});
