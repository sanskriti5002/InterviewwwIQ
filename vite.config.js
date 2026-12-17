import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isDev = mode === 'development'

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      host: '0.0.0.0',
      port: 5173,
      strictPort: false,
      proxy: isDev ? {
        '/tts-proxy': {
          target: 'https://translate.googleapis.com',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/tts-proxy/, '/translate_tts'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              // Google blocks requests that include a non-Google Referer/Origin
              proxyReq.removeHeader('referer');
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('x-forwarded-for');
              proxyReq.setHeader(
                'User-Agent',
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
              );
            });
          },
        },
      } : undefined,
    },
    build: {
      // Code splitting for better performance
      rollupOptions: {
        output: {
          manualChunks: {
            // Vendor chunks
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'ui-vendor': ['lucide-react', 'framer-motion', 'clsx', 'tailwind-merge'],
            'chart-vendor': ['recharts'],
            'ml-vendor': ['@tensorflow/tfjs', 'face-api.js'],
            'utils-vendor': ['axios', 'dayjs'],
          },
        },
      },
      // Increase chunk size warning limit
      chunkSizeWarningLimit: 1000,
    },
  }
})
