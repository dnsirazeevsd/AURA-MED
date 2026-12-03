import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const auraPresetEnum = z.enum([
  'peach-mint',
  'lilac-peach',
  'mint-ivory',
  'peach-lilac',
  'mint-lilac',
  'mint-peach',
  'lilac-mint',
  'peach-ivory',
  'mint-teal',
  'lilac-ivory',
]);

const directions = defineCollection({
  loader: file('src/content/directions/items.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    shortTitle: z.string(),
    tagline: z.string(),
    description: z.string(),
    approachNote: z.string(),
    photoKey: z.string().optional(),
    auraPreset: auraPresetEnum,
    order: z.number(),
  }),
});

const categories = defineCollection({
  loader: file('src/content/categories/items.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    shortTitle: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    summary: z.string(),
    description: z.string(),
    quizSummary: z.string(),
    auraPreset: auraPresetEnum,
    order: z.number(),
  }),
});

const prices = defineCollection({
  loader: file('src/content/prices/catalog.json'),
  schema: z.object({
    id: z.string(),
    code: z.string(),
    title: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    categorySlug: z.string(),
    groupTitle: z.string(),
    duration: z.string(),
    priceFrom: z.number(),
    serviceSlug: z.string().optional(),
    note: z.string().optional(),
  }),
});

const services = defineCollection({
  loader: file('src/content/services/items.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    shortTitle: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    category: z.string(),
    priceId: z.string(),
    duration: z.string(),
    featured: z.boolean().default(false),
    photoKey: z.string().optional(),
    auraPreset: auraPresetEnum,
    codeLabel: z.string(),
    summary: z.string(),
    lead: z.string(),
    whoItIsFor: z.array(z.string()),
    steps: z.array(
      z.object({
        title: z.string(),
        text: z.string(),
      })
    ),
    preparation: z.array(z.string()),
    contraindicationsText: z.string(),
    faq: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
    order: z.number(),
  }),
});

const doctors = defineCollection({
  loader: file('src/content/doctors/items.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    shortName: z.string(),
    initials: z.string(),
    role: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    photoKey: z.string().optional(),
    auraPreset: auraPresetEnum,
    featured: z.boolean().default(false),
    bio: z.string(),
    approach: z.string(),
    specialties: z.array(z.string()),
    consultationFocus: z.array(z.string()),
    scheduleNote: z.string(),
    serviceSlugs: z.array(z.string()),
    order: z.number(),
  }),
});

const promos = defineCollection({
  loader: file('src/content/promos/items.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya', 'all']),
    priceId: z.string(),
    periodLabel: z.string(),
    summary: z.string(),
    includes: z.array(z.string()),
    conditions: z.string(),
    photoKey: z.string().optional(),
    auraPreset: auraPresetEnum,
    relatedServiceSlug: z.string().optional(),
    order: z.number(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    category: z.enum(['Эстетика и кожа', 'Терапия и ритм']),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    publishedAt: z.string(),
    readingTime: z.string(),
    authorSlug: z.string(),
    relatedServiceSlug: z.string(),
    auraPreset: auraPresetEnum,
    featured: z.boolean().default(false),
  }),
});

const faq = defineCollection({
  loader: file('src/content/faq/items.json'),
  schema: z.object({
    id: z.string(),
    group: z.string(),
    groupSlug: z.string(),
    question: z.string(),
    answer: z.string(),
    order: z.number(),
  }),
});

const reviews = defineCollection({
  loader: file('src/content/reviews/items.json'),
  schema: z.object({
    id: z.string(),
    author: z.string(),
    direction: z.enum(['kosmetologiya', 'terapiya']),
    serviceTitle: z.string().optional(),
    doctorSlug: z.string().optional(),
    publishedAt: z.string(),
    text: z.string(),
  }),
});

const licenses = defineCollection({
  loader: file('src/content/licenses/items.json'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    issuer: z.string(),
    issuedAt: z.string().optional(),
    scope: z.string(),
    fileUrl: z.string().optional(),
  }),
});

export const collections = {
  directions,
  categories,
  prices,
  services,
  doctors,
  promos,
  articles,
  faq,
  reviews,
  licenses,
};
