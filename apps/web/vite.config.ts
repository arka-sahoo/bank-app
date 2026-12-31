import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const apiDir = resolve(import.meta.dirname, "../api");
  const { PORT } = loadEnv(mode, apiDir, "PORT");

  return {
    plugins: [react(), tailwindcss()],
    resolve: { tsconfigPaths: true },
    server: {
      proxy: {
        "/api": `http://127.0.0.1:${PORT || 3000}`,
      },
    },
  };
});
