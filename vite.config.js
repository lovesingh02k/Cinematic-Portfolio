import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // relative asset paths: the build works at any URL — username.github.io/<repo>/,
  // a custom domain, Vercel/Netlify, or straight from the dist folder
  base: './',
  plugins: [tailwindcss()],
  server: { open: true },
});
