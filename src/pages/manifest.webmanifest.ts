import type { APIRoute } from 'astro';
import { siteConfig, withBase } from '../config/site';

export const GET: APIRoute = () => {
  const manifest = {
    name: `${siteConfig.brand.name} — ${siteConfig.brand.subtitle}`,
    short_name: siteConfig.brand.name,
    description: siteConfig.seo.defaultDescription,
    lang: 'ru',
    start_url: withBase('/'),
    scope: withBase('/'),
    display: 'standalone',
    background_color: '#F7F3EE',
    theme_color: siteConfig.seo.themeColor,
    icons: [
      {
        src: withBase('/icon-192.png'),
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: withBase('/icon-512.png'),
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: withBase('/favicon.svg'),
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  });
};
