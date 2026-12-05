import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const base = env.VITE_BASE !== undefined && env.VITE_BASE !== "" ? env.VITE_BASE : "/";

  return {
    base,
    plugins: [react()],
    server: {
      port: 5173,
      fs: {
        // The seed data lives in ../shared so the API and the web app stay in sync.
        allow: [".."],
      },
    },
    build: {
      target: "es2022",
    },
  };
});
