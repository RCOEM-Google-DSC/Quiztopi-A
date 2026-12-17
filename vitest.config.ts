import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror the app's tsconfig "@/*" -> "src/*" so route modules
    // (which import "@/lib/...") can be unit-tested.
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
  },
});
