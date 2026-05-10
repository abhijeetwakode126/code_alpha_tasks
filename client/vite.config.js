import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  // Fix: simple-peer uses Node.js globals (global, process, Buffer)
  // Vite needs to define them manually for the browser
  define: {
    global: 'globalThis',
  },

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },

  resolve: {
    alias: {
      // Fix: some packages need the browser version of these Node builtins
      process: 'process/browser',
      buffer: 'buffer',
    },
  },
});