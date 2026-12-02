import { getCollection } from 'astro:content';
import { siteConfig, withBase, type NavItem } from '../config/site';
import { formatPriceFrom } from './format';

export async function getSiteData() {
  const [
    directionsRaw,
    categoriesRaw,
    servicesRaw,
    doctorsRaw,
    pricesRaw,
    promosRaw,
    articlesRaw,
    faqRaw,
    reviewsRaw,
    licensesRaw,
  ] = await Promise.all([
    getCollection('directions'),
    getCollection('categories'),
    getCollection('services'),
    getCollection('doctors'),
    getCollection('prices'),
    getCollection('promos'),
    getCollection('articles'),
    getCollection('faq'),
    getCollection('reviews'),
    getCollection('licenses'),
  ]);

  const directions = [...directionsRaw].sort((a, b) => a.data.order - b.data.order);
  const categories = [...categoriesRaw].sort((a, b) => a.data.order - b.data.order);
  const services = [...servicesRaw].sort((a, b) => a.data.order - b.data.order);
  const doctors = [...doctorsRaw].sort((a, b) => a.data.order - b.data.order);
  const prices = [...pricesRaw];
  const promos = [...promosRaw].sort((a, b) => a.data.order - b.data.order);
  const articles = [...articlesRaw].sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );
  const faq = [...faqRaw].sort((a, b) => a.data.order - b.data.order);
  const reviews = [...reviewsRaw].sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );
  const licenses = [...licensesRaw];

  const priceMap = new Map(prices.map((p) => [p.id, p.data]));

  function getPrice(priceId: string) {
    const entry = priceMap.get(priceId);
    if (!entry) {
      return { amount: 0, formatted: 'по запросу' };
    }
    return {
      amount: entry.priceFrom,
      formatted: formatPriceFrom(entry.priceFrom),
    };
  }

  function filterNav(items: readonly NavItem[]): NavItem[] {
    return items.filter((item) => {
      if (item.requiresCollection === 'reviews') {
        return reviews.length > 0;
      }
      return true;
    });
  }

  return {
    directions,
    categories,
    services,
    doctors,
    prices,
    promos,
    articles,
    faq,
    reviews,
    licenses,
    hasReviews: reviews.length > 0,
    hasLicenses: licenses.length > 0,
    getPrice,
    headerNav: filterNav(siteConfig.navigation.header),
    footerClinicNav: filterNav(siteConfig.navigation.footerClinic),
    footerPatientsNav: filterNav(siteConfig.navigation.footerPatients),
  };
}

export function serviceUrl(category: string, slug: string): string {
  return withBase(`/uslugi/${category}/${slug}/`);
}

export function categoryUrl(category: string): string {
  return withBase(`/uslugi/${category}/`);
}

export function doctorUrl(slug: string): string {
  return withBase(`/vrachi/${slug}/`);
}

export function articleUrl(slug: string): string {
  return withBase(`/blog/${slug}/`);
}

export function bookingUrl(params?: {
  direction?: string;
  service?: string;
  doctor?: string;
  promo?: string;
}): string {
  const base = withBase('/zapis/');
  if (!params) return base;
  const search = new URLSearchParams();
  if (params.direction) search.set('direction', params.direction);
  if (params.service) search.set('service', params.service);
  if (params.doctor) search.set('doctor', params.doctor);
  if (params.promo) search.set('promo', params.promo);
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}
