// // vite.config.ts
// import { defineConfig, type PluginOption } from "vite";
// import react from "@vitejs/plugin-react";
// import * as path from "path";
// import { visualizer } from "rollup-plugin-visualizer";
// import terser from "@rollup/plugin-terser";

// export default defineConfig({
//   plugins: [react(), visualizer() as PluginOption, terser()],

//   resolve: {
//     alias: [
//       { find: "@", replacement: path.resolve(__dirname, "src") },
//       { find: "@core", replacement: path.resolve(__dirname, "../app/src/core") },
//       { find: "@main", replacement: path.resolve(__dirname, "../app/src/main") },
//       { find: "@assets", replacement: path.resolve(__dirname, "../app/src/assets") },
//       { find: "@modules", replacement: path.resolve(__dirname, "../app/src/modules") },

//       // ESTAS DOS LÍNEAS SON LAS QUE FUNCIONAN DE VERDAD
//       { find: "frappe-gantt", replacement: path.resolve(__dirname, "node_modules/frappe-gantt/dist/frappe-gantt.es.js") },
//       { find: /^frappe-gantt\/dist\/frappe-gantt\.css$/, replacement: path.resolve(__dirname, "node_modules/frappe-gantt/dist/frappe-gantt.css") },
//     ],
//   },

//   server: {
//     port: 3000,
//     host: "0.0.0.0",
//   },

//   build: {
//     outDir: "dist",
//     rollupOptions: {
//       output: {
//         manualChunks(id: string) {
//           if (id.includes("react-router-dom") || id.includes("react-router")) return "react-router";
//           if (id.includes("react-toastify")) return "react-toastify";
//           if (id.includes("components-react-mui-kit")) return "components-react-mui-kit";
//           if (id.includes("@mui")) return "mui-chunk";
//           if (id.includes("styled-components")) return "styled-components";
//         },
//       },
//     },
//   },
// });




import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";
import { visualizer } from "rollup-plugin-visualizer";
import terser from "@rollup/plugin-terser";

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react(), visualizer() as PluginOption, terser()],
	resolve: {
		alias: [
			{ find: "@", replacement: path.resolve(__dirname, "src") },
			{ find: "@core", replacement: "../app/src/core" },
			{ find: "@main", replacement: "../app/src/main" },
			{ find: "@assets", replacement: "../app/src/assets" },
			{ find: "@modules", replacement: "../app/src/modules" },
		],
	},


server: {
    port: 3000,
    host: '0.0.0.0',  // permite acceso desde red local si lo necesitas
    proxy: {
      // Todas las peticiones que empiecen con /api van al backend
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        // Rewrite: quita el prefijo /api del path si tu backend espera rutas sin /api
        // Si tu backend tiene /api/login, déjalo como está o quítalo
        rewrite: (path) => path.replace(/^\/api/, '')   // ← CAMBIO recomendado
      },

      // Para rutas específicas como /auth/refresh (opcional, pero útil)
      '/auth': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/auth/, '/auth')  // o quítalo si no es necesario
      },

      // Opcional: si tienes WebSocket en /ws/
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true,               // ← importante para WebSocket
        changeOrigin: true,
        secure: false,
      }
    }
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
