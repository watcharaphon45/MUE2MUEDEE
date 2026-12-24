import { describe, expect, it } from 'vitest';
import { formatStoreHeader, toThaiBahtText } from './thai-baht-text';

describe('toThaiBahtText', () => {
  it('converts zero and nullish values', () => {
    expect(toThaiBahtText(0)).toBe('ศูนย์บาทถ้วน');
    expect(toThaiBahtText(null)).toBe('ศูนย์บาทถ้วน');
    expect(toThaiBahtText(undefined)).toBe('ศูนย์บาทถ้วน');
  });

  it('handles 1, 11, 21, and standard integers', () => {
    expect(toThaiBahtText(1)).toBe('หนึ่งบาทถ้วน');
    expect(toThaiBahtText(11)).toBe('สิบเอ็ดบาทถ้วน');
    expect(toThaiBahtText(21)).toBe('ยี่สิบเอ็ดบาทถ้วน');
    expect(toThaiBahtText(25000)).toBe('สองหมื่นห้าพันบาทถ้วน');
  });

  it('handles satang and millions', () => {
    expect(toThaiBahtText(26200.5)).toBe('สองหมื่นหกพันสองร้อยบาทห้าสิบสตางค์');
    expect(toThaiBahtText(1000001)).toBe('หนึ่งล้านหนึ่งบาทถ้วน');
  });
});

describe('formatStoreHeader', () => {
  it('uses fallback name when store details are null', () => {
    const header = formatStoreHeader(null, "Wat'Camera");
    expect(header.name).toBe("Wat'Camera");
    expect(header.initials).toBe('WC');
    expect(header.metaLine1).toBe('');
    expect(header.metaLine2).toBe('');
  });

  it('formats store address, phone, line, and taxId', () => {
    const header = formatStoreHeader({
      id: '1',
      name: "Wat'Camera Wutthakat",
      code: 'WAT',
      address: '128/4 ถ.วุฒากาศ',
      phone: '089-123-4567',
      line: '@watcamera',
      taxId: '0105564001234',
      primaryColor: '#0284c7',
      isActive: true,
      createdAt: '2026-01-01T00:00:00Z'
    });

    expect(header.metaLine1).toBe('128/4 ถ.วุฒากาศ');
    expect(header.metaLine2).toContain('โทร: 089-123-4567');
    expect(header.metaLine2).toContain('Line: @watcamera');
    expect(header.metaLine2).toContain('เลขประจำตัวผู้เสียภาษี: 0105564001234');
  });
});
