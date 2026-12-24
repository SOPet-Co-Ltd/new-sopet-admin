export type ProductListingKind = 'normal' | 'special';

/** GraphQL `ProductListingKind` enum names (schema uses NORMAL / SPECIAL on input). */
export type GraphqlProductListingKind = 'NORMAL' | 'SPECIAL';

export function toGraphqlProductListingKind(
  kind: string | null | undefined,
): GraphqlProductListingKind | undefined {
  if (kind == null) {
    return undefined;
  }
  if (kind === 'special' || kind === 'SPECIAL') {
    return 'SPECIAL';
  }
  if (kind === 'normal' || kind === 'NORMAL') {
    return 'NORMAL';
  }
  return undefined;
}

export const PRODUCT_LISTING_KIND_NORMAL: ProductListingKind = 'normal';
export const PRODUCT_LISTING_KIND_SPECIAL: ProductListingKind = 'special';

export const PRODUCT_LISTING_KIND_OPTIONS: Array<{
  value: ProductListingKind;
  label: string;
  description: string;
}> = [
  {
    value: PRODUCT_LISTING_KIND_NORMAL,
    label: 'สินค้าทั่วไป',
    description: 'แสดงบนหน้าแรก แนะนำสินค้า และหมวดหมู่ตามปกติ',
  },
  {
    value: PRODUCT_LISTING_KIND_SPECIAL,
    label: 'สินค้าพิเศษ (แสดงเมื่อค้นหาเท่านั้น)',
    description: 'ไม่แสดงบนหน้าแรกหรือรายการแนะนำ — ลูกค้าค้นพบได้จากการค้นหาเท่านั้น',
  },
];

export function labelProductListingKind(kind?: string | null): string {
  if (kind === PRODUCT_LISTING_KIND_SPECIAL) {
    return 'สินค้าพิเศษ (ค้นหาเท่านั้น)';
  }
  return 'สินค้าทั่วไป';
}
