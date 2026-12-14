import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        presentation: fileURLToPath(new URL('./presentation.html', import.meta.url))
      },
      output: {
        manualChunks: {
          three: ['three'],
          chart: ['chart.js']
        }
      }
    }
  }
});
