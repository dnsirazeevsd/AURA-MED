const rawSiteUrl =
  import.meta.env.PUBLIC_SITE_URL ||
  import.meta.env.SITE_URL ||
  import.meta.env.SITE ||
  'https://aura-med.example';

const rawBasePath =
  import.meta.env.PUBLIC_BASE_PATH ||
  import.meta.env.BASE_PATH ||
  import.meta.env.BASE_URL ||
  '/';

export const SITE_URL = rawSiteUrl.replace(/\/+$/, '');
export const BASE_PATH =
  rawBasePath === '/' ? '/' : `/${rawBasePath.replace(/^\/+|\/+$/g, '')}/`;

export function withBase(path: string): string {
  if (!path) return BASE_PATH;
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  if (!clean) return BASE_PATH;
  return `${BASE_PATH}${clean}`;
}

export function toAbsoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const resolved = withBase(path);
  return `${SITE_URL}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}

export interface NavItem {
  label: string;
  href: string;
  requiresCollection?: 'reviews';
}

export const siteConfig = {
  brand: {
    name: 'AURA MED',
    subtitle: 'Клиника эстетической косметологии и превентивной терапии',
    conceptNotice: 'Концепт-проект. AURA MED — вымышленный бренд.',
    contraindications: 'Есть противопоказания, необходима консультация специалиста',
  },
  siteUrl: SITE_URL,
  basePath: BASE_PATH,
  formEndpoint: (import.meta.env.PUBLIC_FORM_ENDPOINT || '').trim(),
  contacts: {
    phoneDisplay: '+7 (812) 000-00-00',
    phoneFormatted: '+7\u00A0(812)\u00A0000\u201100\u201100',
    phoneHref: 'tel:+78120000000',
    email: 'hello@aura-med.example',
    emailHref: 'mailto:hello@aura-med.example',
    city: 'Санкт-Петербург',
    postalCode: '190000',
    addressLine: 'Санкт-Петербург, Примерная набережная, д. 0, корп. 1',
    addressShort: 'Примерная набережная, д. 0, корп. 1',
    entranceNote: 'Отдельный вход со стороны внутреннего сада, первый этаж, без ступеней',
    parkingNote: 'Парковочные места у входа по предварительному звонку администратору',
  },
  hours: {
    display: 'Ежедневно, 09:00–21:00',
    short: '09:00–21:00 без выходных',
    consultationNote: 'Запись на приём ведётся предварительно по времени слота',
    opens: '09:00',
    closes: '21:00',
    daysOfWeek: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
  },
  socials: [
    {
      label: 'Telegram-канал',
      shortLabel: 'Telegram',
      href: 'https://aura-med.example/telegram',
    },
    {
      label: 'Сообщество ВКонтакте',
      shortLabel: 'ВКонтакте',
      href: 'https://aura-med.example/vk',
    },
  ],
  navigation: {
    header: [
      { label: 'Услуги', href: '/uslugi/' },
      { label: 'Врачи', href: '/vrachi/' },
      { label: 'Цены', href: '/ceny/' },
      { label: 'Предложения', href: '/akcii/' },
      { label: 'Отзывы', href: '/otzyvy/', requiresCollection: 'reviews' as const },
      { label: 'О клинике', href: '/o-klinike/' },
      { label: 'Журнал', href: '/blog/' },
      { label: 'Контакты', href: '/kontakty/' },
    ] satisfies NavItem[],
    footerClinic: [
      { label: 'О клинике и подходе', href: '/o-klinike/' },
      { label: 'Специалисты', href: '/vrachi/' },
      { label: 'Прайс-лист', href: '/ceny/' },
      { label: 'Специальные программы', href: '/akcii/' },
      { label: 'Отзывы пациентов', href: '/otzyvy/', requiresCollection: 'reviews' as const },
      { label: 'Частые вопросы', href: '/faq/' },
    ] satisfies NavItem[],
    footerPatients: [
      { label: 'Запись на приём', href: '/zapis/' },
      { label: 'Поиск по сайту', href: '/poisk/' },
      { label: 'Журнал о здоровье', href: '/blog/' },
      { label: 'Контакты и схема проезда', href: '/kontakty/' },
      { label: 'Политика конфиденциальности', href: '/politika-konfidencialnosti/' },
    ] satisfies NavItem[],
  },
  seo: {
    defaultTitle: 'AURA MED — клиника эстетической косметологии и превентивной терапии',
    titleTemplate: '%s — AURA MED',
    defaultDescription:
      'Частная клиника спокойной медицины в Санкт-Петербурге: эстетическая косметология и дерматология, превентивная терапия, чекапы и бережные консультации.',
    locale: 'ru_RU',
    ogImage: '/og-default.jpg',
    themeColor: '#F5F1E9',
  },
} as const;

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: siteConfig.brand.name,
    description: siteConfig.seo.defaultDescription,
    url: toAbsoluteUrl('/'),
    image: toAbsoluteUrl(siteConfig.seo.ogImage),
    telephone: siteConfig.contacts.phoneDisplay,
    email: siteConfig.contacts.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: siteConfig.contacts.city,
      postalCode: siteConfig.contacts.postalCode,
      streetAddress: siteConfig.contacts.addressShort,
      addressCountry: 'RU',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: siteConfig.hours.daysOfWeek,
        opens: siteConfig.hours.opens,
        closes: siteConfig.hours.closes,
      },
    ],
    medicalSpecialty: ['Dermatology', 'PrimaryCare'],
  };
}
