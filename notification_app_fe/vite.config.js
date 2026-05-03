import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5713,
    strictPort: true,
    fs: {
      // Allow Vite to serve files from the parent directory
      // so it can resolve ../../logging_middleware/logger.js
      allow: [path.resolve(__dirname, "..")],
    },
  },
});
