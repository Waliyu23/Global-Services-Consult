import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [inspectAttr(), react()],
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the Supabase client in its own chunk: public pages load it on
        // demand without pulling in the admin dashboard code.
        manualChunks(id) {
          if (id.includes('node_modules/@supabase/') || id.replace(/\\/g, '/').endsWith('/src/lib/supabase.ts')) {
            return 'supabase';
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
