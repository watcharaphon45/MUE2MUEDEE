import { StoreDetails } from '../../core/auth/auth.models';

const THAI_DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const THAI_PLACES = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

function readIntegerPart(intStr: string): string {
  if (!intStr || intStr === '0') {
    return 'ศูนย์';
  }

  let result = '';
  const len = intStr.length;

  for (let i = 0; i < len; i++) {
    const digit = Number(intStr[i]);
    const pos = len - i - 1;
    const placeIdx = pos % 6;

    if (digit !== 0) {
      if (placeIdx === 1 && digit === 1) {
        result += 'สิบ';
      } else if (placeIdx === 1 && digit === 2) {
        result += 'ยี่สิบ';
      } else if (placeIdx === 0 && digit === 1 && pos > 0 && len > 1) {
        // Use "เอ็ด" when preceded by another non-zero digit in the same million-group, or when >= 11
        const prevDigit = i > 0 ? Number(intStr[i - 1]) : 0;
        const groupHasTensOrHigher = len > 1 && (i % 6 !== 0 || prevDigit > 0 || intStr.slice(Math.max(0, i - 5), i).replace(/0/g, '').length > 0);
        result += groupHasTensOrHigher && prevDigit !== 0 ? 'เอ็ด' : (len > 1 && i === len - 1 && Number(intStr[len - 2]) !== 0 ? 'เอ็ด' : 'หนึ่ง');
      } else if (placeIdx === 0 && digit === 1 && i === len - 1 && len > 1 && Number(intStr[len - 2]) !== 0) {
        result += 'เอ็ด';
      } else {
        result += THAI_DIGITS[digit] + THAI_PLACES[placeIdx];
      }
    }

    if (pos > 0 && placeIdx === 0) {
      result += 'ล้าน';
    }
  }

  return result;
}

export function toThaiBahtText(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'ศูนย์บาทถ้วน';
  }

  const isNegative = amount < 0;
  const fixed = Math.abs(amount).toFixed(2);
  const [intPartRaw, decPart] = fixed.split('.');
  const intPart = intPartRaw.replace(/^0+(?=\d)/, '');

  const bahtText = readIntegerPart(intPart) + 'บาท';
  const satangNum = Number(decPart);

  let fullText: string;
  if (satangNum === 0) {
    fullText = `${bahtText}ถ้วน`;
  } else {
    fullText = `${bahtText}${readIntegerPart(String(satangNum))}สตางค์`;
  }

  return isNegative ? `ลบ${fullText}` : fullText;
}

export interface FormattedStoreHeader {
  name: string;
  metaLine1: string;
  metaLine2: string;
  initials: string;
  logoUrl?: string;
}

export function formatStoreHeader(
  store: StoreDetails | null,
  fallbackName = 'MUE2MUEDEE (มือสองมือดี)'
): FormattedStoreHeader {
  const name = store?.name?.trim() || fallbackName;
  const initials = name
    .replace(/[^A-Za-z0-9ก-ฮ]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('') || 'MM';

  const line1Parts: string[] = [];
  if (store?.address?.trim()) line1Parts.push(store.address.trim());

  const line2Parts: string[] = [];
  if (store?.phone?.trim()) line2Parts.push(`โทร: ${store.phone.trim()}`);
  if (store?.line?.trim()) line2Parts.push(`Line: ${store.line.trim()}`);
  if (store?.taxId?.trim()) line2Parts.push(`เลขประจำตัวผู้เสียภาษี: ${store.taxId.trim()}`);

  return {
    name,
    metaLine1: line1Parts.join(' • '),
    metaLine2: line2Parts.join(' • '),
    initials,
    logoUrl: store?.logoUrl || undefined
  };
}
