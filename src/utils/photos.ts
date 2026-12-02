import type { ImageMetadata } from 'astro';
import clinicReception from '../assets/photos/clinic-reception.png';
import doctorCosmetology from '../assets/photos/doctor-cosmetology.png';
import doctorTherapy from '../assets/photos/doctor-therapy.png';
import consultationSession from '../assets/photos/consultation-session.png';
import laserDevice from '../assets/photos/laser-device.png';
import waxSealEnvelope from '../assets/photos/wax-seal-envelope.png';

export type PhotoKey =
  | 'clinic-reception'
  | 'doctor-cosmetology'
  | 'doctor-therapy'
  | 'consultation-session'
  | 'laser-device'
  | 'wax-seal-envelope';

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
    alt: 'Светлая зона ресепшен с округлой каменной стойкой, арочным стеклянным проёмом и деревом в кашпо у окна',
    widths: [480, 768, 1080, 1440, 1920, 2560],
    maxDisplayWidth: 2816,
  },
  'doctor-cosmetology': {
    key: 'doctor-cosmetology',
    image: doctorCosmetology,
    alt: 'Портрет темноволосой женщины в бежевой медицинской форме на фоне светлого кабинета со стеллажом',
    widths: [280, 400, 536],
    maxDisplayWidth: 536,
  },
  'doctor-therapy': {
    key: 'doctor-therapy',
    image: doctorTherapy,
    alt: 'Портрет мужчины в очках и серо-зелёной медицинской форме со стетоскопом на шее в светлом кабинете',
    widths: [280, 400, 538],
    maxDisplayWidth: 538,
  },
  'consultation-session': {
    key: 'consultation-session',
    image: consultationSession,
    alt: 'Специалист в светлом халате показывает экран планшета улыбающейся женщине в белой блузке во время беседы',
    widths: [300, 420, 537],
    maxDisplayWidth: 537,
  },
  'laser-device': {
    key: 'laser-device',
    image: laserDevice,
    alt: 'Белый медицинский аппарат с сенсорным дисплеем и манипулой на шарнирной консоли в солнечном кабинете',
    widths: [300, 420, 535],
    maxDisplayWidth: 535,
  },
  'wax-seal-envelope': {
    key: 'wax-seal-envelope',
    image: waxSealEnvelope,
    alt: 'Светлый бумажный конверт с круглой бежевой сургучной печатью на каменной плите в дневном свете',
    widths: [280, 400, 532],
    maxDisplayWidth: 532,
  },
};

export function getPhoto(key?: string | null): PhotoAsset | undefined {
  if (!key) return undefined;
  return PHOTO_REGISTRY[key as PhotoKey];
}
