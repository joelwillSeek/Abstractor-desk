import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  main: {},
  // A sandboxed preload cannot require packages, so everything is bundled.
  preload: { build: { externalizeDeps: false } },
  renderer: {
    // Inlined data: fonts would be blocked by the Content-Security-Policy.
    build: { assetsInlineLimit: 0 },
    plugins: [react(), tailwindcss()]
  }
})
