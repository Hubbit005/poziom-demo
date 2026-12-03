import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // GitHub Pages serves the project under /poziom-demo/.
  base: '/poziom-demo/',
  plugins: [react(), tailwindcss()],
  build: {
    // Frame sequence and stills live in public/ and are served as-is.
    target: 'es2020',
  },
});
