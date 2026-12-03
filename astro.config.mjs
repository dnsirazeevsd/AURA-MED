import { defineConfig } from 'astro/config';

const rawSite = process.env.PUBLIC_SITE_URL || process.env.SITE_URL || 'https://aura-med.example';
const rawBase = process.env.PUBLIC_BASE_PATH || process.env.BASE_PATH || '/';
const normalizedBase = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;

export default defineConfig({
  site: rawSite,
  base: normalizedBase,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  server: {
    host: '0.0.0.0',
    port: 4321,
    allowedHosts: true,
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  vite: {
    server: {
      host: true,
      allowedHosts: true,
    },
    preview: {
      host: true,
      allowedHosts: true,
    },
  },
});
