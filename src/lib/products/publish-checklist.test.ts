import { describe, expect, it } from 'vitest';
import type { Product } from '@/types';
import { buildLivePublishChecklist } from './publish-checklist';

const product: Product = {
  id: 'prod-1',
  storeId: 'store-1',
  name: 'Server name',
  slug: 'server-name',
  basePrice: 100,
  status: 'draft',
  categoryId: 'cat-1',
  petTypeId: 'pet-1',
  tags: [],
  images: [{ id: 'img-1', imageUrl: 'https://cdn.example.com/a.jpg', sortOrder: 0 }],
  variants: [{ id: 'v1', sku: 'SKU1', price: 100, stockQuantity: 5 }],
};

describe('buildLivePublishChecklist', () => {
  it('uses form overlays for name, category, and pet type', () => {
    const checklist = buildLivePublishChecklist(product, {
      name: '',
      categoryId: '',
      petTypeId: 'pet-1',
    });

    expect(checklist.items.find((i) => i.key === 'name')?.complete).toBe(false);
    expect(checklist.items.find((i) => i.key === 'category')?.complete).toBe(false);
    expect(checklist.items.find((i) => i.key === 'petType')?.complete).toBe(true);
    expect(checklist.canPublish).toBe(false);
  });

  it('marks all items complete when product and form are ready', () => {
    const checklist = buildLivePublishChecklist(product, {
      name: 'Ready product',
      categoryId: 'cat-1',
      petTypeId: 'pet-1',
      hasShipping: true,
    });

    expect(checklist.canPublish).toBe(true);
    expect(checklist.missingKeys).toEqual([]);
  });

  // iss-0079 — one 0 baht variant means the price checklist is not complete.
  it('does not mark price complete when a variant price is 0', () => {
    const checklist = buildLivePublishChecklist(
      {
        ...product,
        variants: [
          { id: 'v1', sku: 'SKU1', price: 0, stockQuantity: 5 },
          { id: 'v2', sku: 'SKU2', price: 80, stockQuantity: 5 },
        ],
      },
      {
        name: 'Ready product',
        categoryId: 'cat-1',
        petTypeId: 'pet-1',
        hasShipping: true,
      },
    );

    expect(checklist.items.find((item) => item.key === 'price')?.complete).toBe(false);
    expect(checklist.canPublish).toBe(false);
  });

  it('requires store shipping options', () => {
    const checklist = buildLivePublishChecklist(product, {
      name: 'Ready product',
      categoryId: 'cat-1',
      petTypeId: 'pet-1',
      hasShipping: false,
    });

    expect(checklist.canPublish).toBe(false);
    expect(checklist.missingKeys).toContain('shipping');
  });
});
