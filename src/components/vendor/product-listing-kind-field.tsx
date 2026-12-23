'use client';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { PRODUCT_LISTING_KIND_OPTIONS, type ProductListingKind } from '@/lib/products/listing-kind';

type ProductListingKindFieldProps = {
  id?: string;
  value: ProductListingKind;
  onChange: (value: ProductListingKind) => void;
  disabled?: boolean;
};

export function ProductListingKindField({
  id = 'listingKind',
  value,
  onChange,
  disabled,
}: ProductListingKindFieldProps) {
  const selected = PRODUCT_LISTING_KIND_OPTIONS.find((option) => option.value === value);

  return (
    <div>
      <Label htmlFor={id}>ประเภทการแสดงสินค้า</Label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as ProductListingKind)}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="mt-1.5 w-full" aria-label="ประเภทการแสดงสินค้า">
          {selected?.label ?? 'สินค้าทั่วไป'}
        </SelectTrigger>
        <SelectContent>
          {PRODUCT_LISTING_KIND_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="mt-1.5 text-xs text-pretty text-muted-foreground">
        {selected?.description ?? 'แสดงบนหน้าแรก แนะนำสินค้า และหมวดหมู่ตามปกติ'}
      </p>
    </div>
  );
}
