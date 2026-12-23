'use client';

import { useState } from 'react';
import { ProductListingKindField } from '@/components/vendor/product-listing-kind-field';
import { Button } from '@/components/ui/button';
import { useUpdateProduct } from '@/hooks/useProductMutations';
import { getErrorMessage } from '@/lib/api/errors';
import { PRODUCT_LISTING_KIND_NORMAL, type ProductListingKind } from '@/lib/products/listing-kind';
import { cn } from '@/lib/utils';

function normalizeListingKind(kind?: string | null): ProductListingKind {
  return kind === 'special' ? 'special' : PRODUCT_LISTING_KIND_NORMAL;
}

type AdminProductListingKindPanelProps = {
  productId: string;
  initialListingKind?: string | null;
};

export function AdminProductListingKindPanel({
  productId,
  initialListingKind,
}: AdminProductListingKindPanelProps) {
  const [listingKindDraft, setListingKindDraft] = useState<ProductListingKind>(() =>
    normalizeListingKind(initialListingKind),
  );
  const [message, setMessage] = useState<string | null>(null);
  const updateMutation = useUpdateProduct();

  async function handleSave() {
    setMessage(null);
    try {
      await updateMutation.mutateAsync({
        id: productId,
        input: { listingKind: listingKindDraft },
      });
      setMessage('บันทึกประเภทการแสดงสินค้าแล้ว');
    } catch (error) {
      setMessage(getErrorMessage(error, 'บันทึกไม่สำเร็จ'));
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-border p-4">
      <ProductListingKindField
        value={listingKindDraft}
        onChange={setListingKindDraft}
        disabled={updateMutation.isPending}
      />
      {message ? (
        <p
          role="status"
          className={cn('text-sm', message.includes('ไม่สำเร็จ') ? 'text-danger' : 'text-success')}
        >
          {message}
        </p>
      ) : null}
      <Button
        type="button"
        variant="outline"
        disabled={updateMutation.isPending}
        aria-busy={updateMutation.isPending}
        onClick={() => void handleSave()}
      >
        {updateMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกประเภทการแสดง'}
      </Button>
    </div>
  );
}
