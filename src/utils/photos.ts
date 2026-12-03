import type { ImageMetadata } from 'astro';
import barrierCareStill from '../assets/photos/barrier-care-still.jpg';
import circadianCalmStill from '../assets/photos/circadian-calm-still.jpg';
import clinicReception from '../assets/photos/clinic-reception.png';
import consultationSession from '../assets/photos/consultation-session.png';
import dermatoscopyStill from '../assets/photos/dermatoscopy-still.jpg';
import diagnosticCabinet from '../assets/photos/diagnostic-cabinet.jpg';
import doctorCosmetology from '../assets/photos/doctor-cosmetology.png';
import doctorTherapy from '../assets/photos/doctor-therapy.png';
import interiorLounge from '../assets/photos/interior-lounge.jpg';
import laserDevice from '../assets/photos/laser-device.png';
import treatmentSuite from '../assets/photos/treatment-suite.jpg';
import waxSealEnvelope from '../assets/photos/wax-seal-envelope.png';

export type PhotoKey =
  | 'clinic-reception'
  | 'doctor-cosmetology'
  | 'doctor-therapy'
  | 'consultation-session'
  | 'laser-device'
  | 'wax-seal-envelope'
  | 'interior-lounge'
  | 'treatment-suite'
  | 'diagnostic-cabinet'
  | 'dermatoscopy-still'
  | 'barrier-care-still'
  | 'circadian-calm-still';

export interface PhotoAsset {
  key: PhotoKey;
  image: ImageMetadata;
  alt: string;
  widths: number[];
  maxDisplayWidth: number;
}

export const PHOTO_REGISTRY: Record<PhotoKey, PhotoAsset> = {
  'clinic-reception': {
    key: 'clinic-reception',
    image: clinicReception,
    alt: 'Светлая зона ресепшен с каменной стойкой, арочным стеклянным проёмом и оливковым деревом у окна',
    widths: [480, 768, 1080, 1440, 1920, 2560],
    maxDisplayWidth: 2816,
  },
  'interior-lounge': {
    key: 'interior-lounge',
    image: interiorLounge,
    alt: 'Камерная гостиная ожидания клиники со стенами ручной штукатурки, травертиновым столом и видом во внутренний сад',
    widths: [400, 680, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'treatment-suite': {
    key: 'treatment-suite',
    image: treatmentSuite,
    alt: 'Светлый дерматологический кабинет с дубовыми панелями, кушеткой в льняном текстиле и мягким дневным светом',
    widths: [400, 680, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'diagnostic-cabinet': {
    key: 'diagnostic-cabinet',
    image: diagnosticCabinet,
    alt: 'Кабинет превентивной терапии с дубовым столом для неспешной беседы, мягкими креслами и дневным освещением',
    widths: [400, 680, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'dermatoscopy-still': {
    key: 'dermatoscopy-still',
    image: dermatoscopyStill,
    alt: 'Оптический дерматоскоп, матовые стеклянные флаконы и льняная салфетка на плите из травертина в утреннем свете',
    widths: [360, 640, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'barrier-care-still': {
    key: 'barrier-care-still',
    image: barrierCareStill,
    alt: 'Керамический флакон, прозрачная текстура восстанавливающей сыворотки и сложенный лён на тёплом камне',
    widths: [360, 640, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'circadian-calm-still': {
    key: 'circadian-calm-still',
    image: circadianCalmStill,
    alt: 'Травертиновая тумба со стеклянным графином воды и креслом у высокого окна, выходящего в тихий сад',
    widths: [360, 640, 960, 1280, 1408],
    maxDisplayWidth: 1408,
  },
  'doctor-cosmetology': {
    key: 'doctor-cosmetology',
    image: doctorCosmetology,
    alt: 'Портрет врача-дерматолога в бежевой медицинской форме в светлом кабинете клиники',
    widths: [280, 400, 536],
    maxDisplayWidth: 536,
  },
  'doctor-therapy': {
    key: 'doctor-therapy',
    image: doctorTherapy,
    alt: 'Портрет врача-терапевта в очках и оливковой медицинской форме со стетоскопом в светлом кабинете',
    widths: [280, 400, 538],
    maxDisplayWidth: 538,
  },
  'consultation-session': {
    key: 'consultation-session',
    image: consultationSession,
    alt: 'Врач разбирает показатели на экране планшета вместе с пациенткой во время спокойной очной беседы',
    widths: [300, 420, 537],
    maxDisplayWidth: 537,
  },
  'laser-device': {
    key: 'laser-device',
    image: laserDevice,
    alt: 'Многофункциональная лазерная платформа в солнечном процедурном кабинете клиники',
    widths: [300, 420, 535],
    maxDisplayWidth: 535,
  },
  'wax-seal-envelope': {
    key: 'wax-seal-envelope',
    image: waxSealEnvelope,
    alt: 'Хлопковый конверт с бежевой сургучной печатью на каменной поверхности в естественном свете',
    widths: [280, 400, 532],
    maxDisplayWidth: 532,
  },
};

export function getPhoto(key?: string | null): PhotoAsset | undefined {
  if (!key) return undefined;
  return PHOTO_REGISTRY[key as PhotoKey];
}

const SERVICE_PHOTO_MAP: Record<string, PhotoKey> = {
  'lazernoe-obnovlenie-kozhi': 'laser-device',
  'fototerapiya-tona-kozhi': 'treatment-suite',
  'mikroigolchatyj-rf-lifting': 'treatment-suite',
  'cifrovaya-dermatoskopiya': 'dermatoscopy-still',
  'biorevitalizaciya-gidrataciya': 'barrier-care-still',
  'barernyj-fermentnyj-uhod': 'barrier-care-still',
  'pervichnyj-priem-terapevta': 'consultation-session',
  'razbor-laboratornyh-pokazatelej': 'diagnostic-cabinet',
  'korrekciya-sna-i-ustalosti': 'circadian-calm-still',
  'bazovyj-chekap-ravnovesie': 'diagnostic-cabinet',
  'kardiometabolicheskij-profil': 'diagnostic-cabinet',
  'skrining-deficitnyh-sostoyanij': 'circadian-calm-still',
};

const CATEGORY_PHOTO_MAP: Record<string, PhotoKey> = {
  'apparatnaya-kosmetologiya': 'treatment-suite',
  'dermatologiya-i-uhod': 'dermatoscopy-still',
  'preventivnaya-terapiya': 'diagnostic-cabinet',
  'chekapy-i-diagnostika': 'circadian-calm-still',
};

const PROMO_PHOTO_MAP: Record<string, PhotoKey> = {
  'pervoe-znakomstvo': 'consultation-session',
  'spokojnyj-barer-kozhi': 'barrier-care-still',
  'sertifikat-zaboty': 'wax-seal-envelope',
};

const ARTICLE_PHOTO_MAP: Record<string, PhotoKey> = {
  'apparatnye-metodiki-bez-speshki': 'treatment-suite',
  'hronicheskaya-ustalost-i-son': 'circadian-calm-still',
  'kak-podgotovitsya-k-priemu-terapevta': 'diagnostic-cabinet',
  'kozhnyj-barer-v-otopitelnyj-sezon': 'barrier-care-still',
  'opticheskaya-dermatoskopiya-ezhegodno': 'dermatoscopy-still',
  'razumnyj-chekap-bez-trevogi': 'interior-lounge',
};

export function resolveServicePhoto(serviceId: string, explicitKey?: string): PhotoKey {
  if (explicitKey && explicitKey in PHOTO_REGISTRY) {
    return explicitKey as PhotoKey;
  }
  return SERVICE_PHOTO_MAP[serviceId] ?? 'treatment-suite';
}

export function resolveCategoryPhoto(categoryId: string): PhotoKey {
  return CATEGORY_PHOTO_MAP[categoryId] ?? 'interior-lounge';
}

export function resolvePromoPhoto(promoId: string, explicitKey?: string): PhotoKey {
  if (explicitKey && explicitKey in PHOTO_REGISTRY) {
    return explicitKey as PhotoKey;
  }
  return PROMO_PHOTO_MAP[promoId] ?? 'interior-lounge';
}

export function resolveArticlePhoto(articleSlug: string): PhotoKey {
  return ARTICLE_PHOTO_MAP[articleSlug] ?? 'interior-lounge';
}
