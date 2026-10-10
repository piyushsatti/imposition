import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pkgRoot = resolve(import.meta.dirname, "../../packages/imposition");

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "imposition/react": resolve(pkgRoot, "src/react/index.ts"),
      "imposition/styles.css": resolve(pkgRoot, "src/styles/styles.css"),
      imposition: resolve(pkgRoot, "src/index.ts"),
    },
    conditions: ["development", "import"],
  },
  server: {
    port: 5199,
    strictPort: true,
  },
});
