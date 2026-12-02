import type { APIRoute } from 'astro';
import { withBase } from '../config/site';
import { articleUrl, doctorUrl, getSiteData, serviceUrl } from '../utils/data';
import { formatPriceFrom } from '../utils/format';

export interface SearchDocument {
  id: string;
  type: 'service' | 'doctor' | 'article' | 'price' | 'faq';
  typeLabel: string;
  title: string;
  snippet: string;
  keywords: string;
  url: string;
}

export const GET: APIRoute = async () => {
  const { services, doctors, articles, prices, faq, getPrice } = await getSiteData();

  const docs: SearchDocument[] = [];

  for (const srv of services) {
    const price = getPrice(srv.data.priceId);
    docs.push({
      id: `service-${srv.id}`,
      type: 'service',
      typeLabel: 'Услуга',
      title: srv.data.title,
      snippet: `${price.formatted} · ${srv.data.duration} — ${srv.data.summary}`,
      keywords: [srv.data.shortTitle, srv.data.codeLabel, ...srv.data.whoItIsFor].join(' '),
      url: serviceUrl(srv.data.category, srv.id),
    });
  }

  for (const doc of doctors) {
    docs.push({
      id: `doctor-${doc.id}`,
      type: 'doctor',
      typeLabel: 'Врач',
      title: doc.data.name,
      snippet: `${doc.data.role}. ${doc.data.specialties.join(', ')}`,
      keywords: [...doc.data.specialties, doc.data.bio].join(' '),
      url: doctorUrl(doc.id),
    });
  }

  for (const art of articles) {
    docs.push({
      id: `article-${art.id}`,
      type: 'article',
      typeLabel: 'Журнал',
      title: art.data.title,
      snippet: `${art.data.category} · ${art.data.readingTime} — ${art.data.excerpt}`,
      keywords: `${art.data.category} ${art.data.excerpt}`,
      url: articleUrl(art.id),
    });
  }

  for (const row of prices) {
    if (row.data.serviceSlug) continue; // already covered by rich service entry
    docs.push({
      id: `price-${row.id}`,
      type: 'price',
      typeLabel: 'Прайс',
      title: row.data.title,
      snippet: `${formatPriceFrom(row.data.priceFrom)} · ${row.data.duration} (${row.data.groupTitle})`,
      keywords: `${row.data.code} ${row.data.groupTitle}`,
      url: `${withBase('/ceny/')}?q=${encodeURIComponent(row.data.code)}`,
    });
  }

  for (const item of faq) {
    docs.push({
      id: `faq-${item.id}`,
      type: 'faq',
      typeLabel: 'Вопрос',
      title: item.data.question,
      snippet: item.data.answer.slice(0, 140) + (item.data.answer.length > 140 ? '…' : ''),
      keywords: `${item.data.group} ${item.data.answer}`,
      url: `${withBase('/faq/')}#${item.id}`,
    });
  }

  return new Response(JSON.stringify(docs), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
