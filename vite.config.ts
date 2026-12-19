import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import terser from "@rollup/plugin-terser";

const sourceRoot = decodeURIComponent(
  new URL("./src", import.meta.url).pathname,
).replace(/^\/([A-Za-z]:\/)/, "$1");

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), terser()],
  resolve: {
    alias: [
      { find: "@", replacement: sourceRoot },
      { find: "@core", replacement: "../app/src/core" },
      { find: "@main", replacement: "../app/src/main" },
      { find: "@assets", replacement: "../app/src/assets" },
      { find: "@modules", replacement: "../app/src/modules" },
    ],
  },

  server: {
    port: 3000,
    host: "0.0.0.0", // permite acceso desde red local si lo necesitas
    proxy: {
      // Todas las peticiones que empiecen con /api van al backend
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        secure: false,
      },

      // Para rutas específicas como /auth/refresh (opcional, pero útil)
      "/auth": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/auth/, "/auth"), // o quítalo si no es necesario
      },

      // Opcional: si tienes WebSocket en /ws/
      "/ws": {
        target: "ws://127.0.0.1:8000",
        ws: true, // ← importante para WebSocket
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: "dist",

    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("react-router-dom") || id.includes("react-router")) {
            return "react-router";
          }
          if (id.includes("react-toastify")) {
            return "react-toastify";
          }
          if (id.includes("components-react-mui-kit")) {
            return "components-react-mui-kit";
          }
          if (id.includes("@mui")) {
            return "mui-chunk";
          }
          if (id.includes("styled-components")) {
            return "styled-components";
          }
        },
      },
    },
  },
});
