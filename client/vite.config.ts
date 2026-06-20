import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; import path from 'path';
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@ht/shared': path.resolve(__dirname, '../shared/src') } },
  server: { port: 5174, host: true, allowedHosts: ['localhost', '.loca.lt'], proxy: { '/api': { target: 'http://localhost:3002', changeOrigin: true } } },
});
