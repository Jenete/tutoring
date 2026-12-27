import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const page = (path) => resolve(import.meta.dirname, path);

export default defineConfig({
  plugins: [react()],
  // Relative asset links, so the same build works at user.github.io/repo/ and on a custom domain.
  base: './',
  build: {
    rolldownOptions: {
      // Real pages: GitHub Pages has no rewrites, and parents never download the admin code.
      input: {
        main: page('index.html'),
        admin: page('admin/index.html'),
        privacy: page('privacy/index.html'),
        invoice: page('invoice/index.html'),
      },
    },
  },
});
