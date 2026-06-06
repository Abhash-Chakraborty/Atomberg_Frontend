import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(() => {
  const proxyTarget = process.env.API_PROXY_TARGET || 'http://127.0.0.1:8011';
  const proxy = {
    '/api': {
      target: proxyTarget,
      changeOrigin: true,
    },
    '/health': {
      target: proxyTarget,
      changeOrigin: true,
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      proxy,
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      proxy,
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/recharts')) return 'charts';
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) return 'react';
            return undefined;
          },
        },
      },
    },
  };
});
