import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
    },
  },

  build: {
    // Split vendor code so browsers can cache it independently of app code
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'icons': ['lucide-react'],
        },
      },
    },

    // Drop console/debugger in production
    minify: 'esbuild',
    esbuildOptions: {
      drop: ['console', 'debugger'],
    },

    // Warn if any chunk exceeds 400 KB
    chunkSizeWarningLimit: 400,

    // Smaller assets inlined as base64 (default 4 KB)
    assetsInlineLimit: 4096,
  },
})
