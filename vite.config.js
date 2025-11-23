import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path"; // Necesario para resolver rutas

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // Alias @ apunta a src/
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000", // Redirige a Laravel
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
