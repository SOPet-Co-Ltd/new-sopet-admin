import { describe, expect, it } from 'vitest';

import { toGraphqlProductListingKind } from '@/lib/products/listing-kind';

describe('toGraphqlProductListingKind', () => {
  it('maps UI values to GraphQL enum names', () => {
    expect(toGraphqlProductListingKind('special')).toBe('SPECIAL');
    expect(toGraphqlProductListingKind('normal')).toBe('NORMAL');
  });

  it('passes through GraphQL enum names (idempotent)', () => {
    expect(toGraphqlProductListingKind('SPECIAL')).toBe('SPECIAL');
    expect(toGraphqlProductListingKind('NORMAL')).toBe('NORMAL');
  });

  it('returns undefined when listing kind is omitted', () => {
    expect(toGraphqlProductListingKind(undefined)).toBeUndefined();
    expect(toGraphqlProductListingKind(null)).toBeUndefined();
  });
});
