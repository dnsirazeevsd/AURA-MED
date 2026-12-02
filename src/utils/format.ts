const SHORT_WORDS_RE =
  /(^|[\s«„(—–])(в|к|с|у|о|и|а|но|от|до|на|по|за|из|не|ни|об|со|во|ко|без|при|для|под|над)\s+/gi;

/**
 * Неразрывные пробелы после коротких русских предлогов и союзов,
 * а также перед тире и знаком рубля для аккуратной вёрстки строк.
 */
export function typograf(input: string): string {
  if (!input) return '';
  let result = input;
  // Run twice to catch consecutive short words like "и в "
  result = result.replace(SHORT_WORDS_RE, '$1$2\u00A0');
  result = result.replace(SHORT_WORDS_RE, '$1$2\u00A0');
  result = result.replace(/\s+—/g, '\u00A0—');
  result = result.replace(/(\d)\s+(₽|мин|ч\b|дн\.|мес\.)/g, '$1\u00A0$2');
  return result;
}

export function formatNumberRu(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

export function formatPriceFrom(amount: number): string {
  return `от\u00A0${formatNumberRu(amount)}\u00A0₽`;
}

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export function formatDateRu(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return `${day}\u00A0${MONTHS_GENITIVE[month - 1]}\u00A0${year}`;
}
