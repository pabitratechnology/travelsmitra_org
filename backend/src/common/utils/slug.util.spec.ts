import { toSlug } from './slug.util';

describe('toSlug', () => {
  it('creates clean SEO-friendly slugs', () => {
    expect(toSlug('Kalinga Bay Resort — Puri!')).toBe('kalinga-bay-resort-puri');
    expect(toSlug('  Luxury   Beach   Weddings  ')).toBe('luxury-beach-weddings');
  });
});
