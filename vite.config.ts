import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cspPlugin } from './server/csp'

export default defineConfig({
  plugins: [react(), cspPlugin()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
})
