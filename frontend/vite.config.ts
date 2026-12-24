import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: Number(process.env.UI_PORT ?? 5173),
    strictPort: true, // the API only accepts this origin
    proxy: { '/api': { target: `http://127.0.0.1:${process.env.PORT ?? 3001}`, changeOrigin: true } },
  },
});
