import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build:
    mode === 'wordpress'
      ? {
          outDir: 'runthings-contacta-signage-generator-tool/assets',
          assetsDir: 'bundle',
          emptyOutDir: true,
          manifest: 'manifest.json',
        }
      : undefined,
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: true,
    globals: true,
    coverage: {
      reporter: ['text', 'html'],
    },
  },
}));
