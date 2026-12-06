import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.SHEGER_API_TARGET || "http://127.0.0.1:8000";
  const proxy = Object.fromEntries(
    ["/api/", "/media/", "/admin/", "/static/"].map((path) => [
      path,
      { target, changeOrigin: path !== "/admin/" },
    ]),
  );
  return {
    plugins: [react()],
    server: { port: 3000, proxy },
    preview: { proxy },
  };
});
