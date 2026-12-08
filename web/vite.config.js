import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: here,
  plugins: [react()],
  server: { fs: { allow: [path.join(here, '..')] }, proxy: { '/api': `http://localhost:${process.env.API_PORT || 3001}` } },
  build: { outDir: path.join(here, 'dist'), emptyOutDir: true },
});
