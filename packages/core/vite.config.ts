import { defineConfig } from "vitest/config";

// One entry per subpath export (see package.json `exports`) so bundlers can import only what they use.
const entries = {
  index: "src/index.ts",
  dates: "src/dates.ts",
  recurrence: "src/recurrence.ts",
  ics: "src/ics.ts",
  storage: "src/storage.ts",
  store: "src/store.ts",
  labels: "src/labels.ts",
  "business-hours": "src/business-hours.ts",
  layout: "src/state.ts",
};

export default defineConfig({
  build: { lib: { entry: entries, formats: ["es"] } },
  test: { environment: "jsdom", globals: true },
});
