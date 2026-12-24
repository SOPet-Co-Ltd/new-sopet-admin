import { beforeEach, describe, expect, it, vi } from 'vitest';

const executeMutation = vi.fn();

vi.mock('@/lib/graphql/client', () => ({
  executeMutation: (...args: unknown[]) => executeMutation(...args),
}));

describe('product listingKind GraphQL variables', () => {
  beforeEach(() => {
    executeMutation.mockReset();
    executeMutation.mockResolvedValue({
      createProduct: {
        id: 'prod-1',
        storeId: 'store-1',
        name: 'Test',
        slug: 'test',
        basePrice: 0,
        listingKind: 'special',
        status: 'draft',
        tags: [],
        reviewCount: 0,
        soldCount: 0,
      },
      updateProduct: {
        id: 'prod-1',
        storeId: 'store-1',
        name: 'Test',
        slug: 'test',
        basePrice: 0,
        listingKind: 'special',
        status: 'draft',
        tags: [],
        reviewCount: 0,
        soldCount: 0,
      },
    });
  });

  it('createProduct sends SPECIAL when UI value is special', async () => {
    const { createProduct } = await import('./products');
    await createProduct({ name: 'Test', basePrice: 0, listingKind: 'special' });

    expect(executeMutation).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        input: expect.objectContaining({ listingKind: 'SPECIAL' }),
      }),
    );
  });

  it('updateProduct sends NORMAL when UI value is normal', async () => {
    const { updateProduct } = await import('./products');
    await updateProduct('prod-1', { listingKind: 'normal' });

    expect(executeMutation).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        input: expect.objectContaining({ listingKind: 'NORMAL' }),
      }),
    );
  });
});
