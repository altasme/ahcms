import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// The admin is a separate client-side app so none of its code reaches the public pages.
// Output lands in dist/admin and is served by worker/index.js under /admin.
export default defineConfig({
  root: path.resolve(__dirname, "admin"),
  base: "/admin/",
  publicDir: false,
  plugins: [react()],
  server: { fs: { allow: [path.resolve(__dirname)] } },
  build: { outDir: path.resolve(__dirname, "dist/admin"), emptyOutDir: true, assetsDir: "assets", sourcemap: false },
  css: { postcss: path.resolve(__dirname) },
});
