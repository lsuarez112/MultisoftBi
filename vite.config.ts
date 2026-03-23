/**
 * Configuración de Vite para desarrollo y build.
 *
 * - Desarrollo: proxy /api al backend (VITE_PROXY_TARGET) y reescribe quitando el prefijo /api.
 * - Resolución de imports: alias "@" -> ./src.
 */

import path from "path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  /** URL del backend; en .env.local: VITE_PROXY_TARGET=http://host:puerto */
  const proxyTarget = env.VITE_PROXY_TARGET ?? "http://localhost:30501"

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    base: "./",
    server: {
      host: true,
      port: 5173,
      proxy: {
        /** /api/* se reenvía al backend; rewrite quita el prefijo /api (ej. /api/auth/login → /auth/login). */
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  }
})