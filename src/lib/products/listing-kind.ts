export type ProductListingKind = 'normal' | 'special';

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
