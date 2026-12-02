import type { APIRoute } from 'astro';
import { toAbsoluteUrl } from '../config/site';
import { getSiteData } from '../utils/data';

export const GET: APIRoute = async () => {
  const { categories, services, doctors, articles, hasReviews } = await getSiteData();

  const staticPaths = [
    '/',
    '/uslugi/',
    '/vrachi/',
    '/ceny/',
    '/akcii/',
    ...(hasReviews ? ['/otzyvy/'] : []),
    '/o-klinike/',
    '/blog/',
    '/faq/',
    '/kontakty/',
    '/zapis/',
    '/poisk/',
    '/politika-konfidencialnosti/',
  ];

  const categoryPaths = categories.map((c) => `/uslugi/${c.id}/`);
  const servicePaths = services.map((s) => `/uslugi/${s.data.category}/${s.id}/`);
  const doctorPaths = doctors.map((d) => `/vrachi/${d.id}/`);
  const articlePaths = articles.map((a) => `/blog/${a.id}/`);

  const allUrls = [
    ...staticPaths,
    ...categoryPaths,
    ...servicePaths,
    ...doctorPaths,
    ...articlePaths,
  ].map((p) => toAbsoluteUrl(p));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((loc) => `  <url>\n    <loc>${loc}</loc>\n  </url>`).join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
