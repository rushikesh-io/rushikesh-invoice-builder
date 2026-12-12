// vite.config.js
// Vite build configuration.
// - react()       -> enables JSX + Fast Refresh for React components
// - tailwindcss() -> Tailwind CSS v4 plugin (reads the @import in src/index.css)
// - test          -> settings for Vitest (run the tests with: npm test)
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // html2pdf.js is a big library, so allow a larger bundle without a warning
  build: { chunkSizeWarningLimit: 1500 },
  test: {
    environment: 'jsdom', // a fake browser so React components can render in tests
    setupFiles: './src/test/setup.js',
    globals: true,
  },
})
