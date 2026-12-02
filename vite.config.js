import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// VITE_BASE: ruta donde se publica la app. En GitHub Pages es "/<nombre-del-repo>/".
// En local no se define y queda "/".
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
})
