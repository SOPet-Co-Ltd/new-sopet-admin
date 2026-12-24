import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  CREATE_PRODUCT,
  DELETE_PRODUCT,
  PRODUCT_PUBLISH_CHECKLIST_QUERY,
  PRODUCT_QUERY,
  PRODUCT_VARIANT_SYNC_IMPACT,
  PUBLISH_PRODUCT,
  PUBLISH_PRODUCTS,
  SYNC_PRODUCT_VARIANTS,
  UPDATE_PRODUCT,
  UPDATE_PRODUCT_VARIANT,
  VENDOR_PRODUCT_STATUS_PROBE_QUERY,
  VENDOR_PRODUCTS_QUERY,
  VENDOR_PUBLISHABLE_PRODUCTS_QUERY,
  VENDOR_PUBLISHABLE_PRODUCT_IDS_QUERY,
  VENDOR_PRODUCT_LEARNED_SEARCH_KEYWORDS_QUERY,
} from '@/lib/graphql/documents';
import { mapPagination, mapProduct } from '@/lib/graphql/mappers';
import { toGraphqlProductListingKind } from '@/lib/products/listing-kind';
import { getErrorMessage } from '@/lib/api/errors';
import { variantItemsToSyncInput, type VariantItem } from '@/lib/variants';
import type {
  BatchPublishProductsResult,
  CreateProductInput,
  Product,
  ProductPublishChecklist,
  ProductVariantSyncImpact,
  ProductsQueryParams,
  ProductsResult,
  SyncVariantInput,
  UpdateProductInput,
} from '@/types';

/** Shared GraphQL variables for impact preview and sync — keep payloads identical. */
export function toSyncVariantGraphqlVariables(variants: SyncVariantInput[] | VariantItem[]): Array<{
  id?: string;
  sku: string;
  barcode?: string | null;
  stockQuantity: number;
  price?: number;
  priceModifier?: number;
  compareAtPrice?: number | null;
  attributes: string;
}> {
  if (variants.length > 0 && 'options' in variants[0]) {
    return variantItemsToSyncInput(variants as VariantItem[]).map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      barcode: variant.barcode ?? null,
      stockQuantity: variant.stockQuantity,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? null,
      attributes: JSON.stringify(variant.attributes),
    }));
  }

  return (variants as SyncVariantInput[]).map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    stockQuantity: variant.stockQuantity,
    ...(variant.barcode !== undefined ? { barcode: variant.barcode } : {}),
    ...(variant.price !== undefined ? { price: variant.price } : {}),
    ...(variant.priceModifier !== undefined ? { priceModifier: variant.priceModifier } : {}),
    compareAtPrice: variant.compareAtPrice ?? null,
    attributes: JSON.stringify(variant.attributes),
  }));
}

export function getProduct(id: string): Promise<Product> {
  return executeQuery<{ vendorProduct: Parameters<typeof mapProduct>[0] }>(PRODUCT_QUERY, {
    id,
  }).then((data) => mapProduct(data.vendorProduct));
}

export function getVendorProductLearnedSearchKeywords(productId: string): Promise<string[]> {
  return executeQuery<{ vendorProductLearnedSearchKeywords: string[] }>(
    VENDOR_PRODUCT_LEARNED_SEARCH_KEYWORDS_QUERY,
    { productId },
  ).then((data) => data.vendorProductLearnedSearchKeywords);
}

export function getProductPublishChecklist(productId: string): Promise<ProductPublishChecklist> {
  return executeQuery<{
    productPublishChecklist: ProductPublishChecklist;
  }>(PRODUCT_PUBLISH_CHECKLIST_QUERY, { productId }).then((data) => data.productPublishChecklist);
}

export function publishProduct(id: string): Promise<Product> {
  return executeMutation<{ publishProduct: Parameters<typeof mapProduct>[0] }>(PUBLISH_PRODUCT, {
    id,
  }).then((data) => mapProduct(data.publishProduct));
}

export function publishProducts(ids: string[]): Promise<BatchPublishProductsResult> {
  return executeMutation<{ publishProducts: BatchPublishProductsResult }>(PUBLISH_PRODUCTS, {
    ids,
  }).then((data) => data.publishProducts);
}

export function getVendorProducts(
  params: Omit<ProductsQueryParams, 'storeId'> = {},
): Promise<ProductsResult> {
  return executeQuery<{
    vendorProducts: {
      items: Parameters<typeof mapProduct>[0][];
      pagination: Parameters<typeof mapPagination>[0];
    };
  }>(VENDOR_PRODUCTS_QUERY, params).then((data) => ({
    items: data.vendorProducts.items.map(mapProduct),
    pagination: mapPagination(data.vendorProducts.pagination),
  }));
}

export function getVendorPublishedProductProbe(): Promise<Array<{ id: string; status: string }>> {
  return executeQuery<{
    vendorProducts: { items: Array<{ id: string; status: string }> };
  }>(VENDOR_PRODUCT_STATUS_PROBE_QUERY, { page: 1, limit: 1, status: 'published' }).then(
    (data) => data.vendorProducts.items,
  );
}

export function getVendorPublishableProducts(
  params: { search?: string; page?: number; limit?: number } = {},
): Promise<ProductsResult> {
  return executeQuery<{
    vendorPublishableProducts: {
      items: Parameters<typeof mapProduct>[0][];
      pagination: Parameters<typeof mapPagination>[0];
    };
  }>(VENDOR_PUBLISHABLE_PRODUCTS_QUERY, params).then((data) => ({
    items: data.vendorPublishableProducts.items.map(mapProduct),
    pagination: mapPagination(data.vendorPublishableProducts.pagination),
  }));
}

/** One lightweight IDs query for select-all (no product/image/variant hydration). */
export async function getAllVendorPublishableProductIds(
  params: { search?: string } = {},
): Promise<string[]> {
  const result = await executeQuery<{
    vendorPublishableProductIds: { ids: string[]; total: number };
  }>(VENDOR_PUBLISHABLE_PRODUCT_IDS_QUERY, {
    search: params.search,
  });
  return result.vendorPublishableProductIds.ids;
}

/** Smaller chunks stay under Cloudflare's 120s proxy window even on a slow origin. */
export const BATCH_PUBLISH_MAX_IDS = 10;

export type BatchPublishProgress = {
  processed: number;
  total: number;
  chunkStart: number;
  chunkEnd: number;
};

export type BatchPublishProgressCallback = (progress: BatchPublishProgress) => void;

/** Publish in chunks of BATCH_PUBLISH_MAX_IDS and merge partial-success results. */
export async function publishProductsBatched(
  ids: string[],
  onProgress?: BatchPublishProgressCallback,
): Promise<BatchPublishProductsResult> {
  const uniqueIds = [...new Set(ids)];
  const publishedIds: string[] = [];
  const failures: BatchPublishProductsResult['failures'] = [];
  const total = uniqueIds.length;

  for (let i = 0; i < uniqueIds.length; i += BATCH_PUBLISH_MAX_IDS) {
    const chunk = uniqueIds.slice(i, i + BATCH_PUBLISH_MAX_IDS);
    const chunkStart = i + 1;
    const chunkEnd = Math.min(i + chunk.length, total);
    onProgress?.({
      processed: i,
      total,
      chunkStart,
      chunkEnd,
    });

    try {
      const result = await publishProducts(chunk);
      publishedIds.push(...result.publishedIds);
      failures.push(...result.failures);
    } catch (err) {
      const message = getErrorMessage(err, 'เผยแพร่สินค้าไม่สำเร็จ');
      for (const productId of chunk) {
        failures.push({
          productId,
          code: 'CHUNK_FAILED',
          message,
        });
      }
    }

    onProgress?.({
      processed: chunkEnd,
      total,
      chunkStart,
      chunkEnd,
    });
  }

  return {
    publishedCount: publishedIds.length,
    failedCount: failures.length,
    publishedIds,
    failures,
  };
}

function withGraphqlListingKind<T extends CreateProductInput | UpdateProductInput>(input: T): T {
  if (input.listingKind === undefined) {
    return input;
  }
  const listingKind = toGraphqlProductListingKind(input.listingKind);
  if (listingKind === undefined) {
    return input;
  }
  return { ...input, listingKind } as T;
}

export function createProduct(input: CreateProductInput): Promise<Product> {
  return executeMutation<{ createProduct: Parameters<typeof mapProduct>[0] }>(CREATE_PRODUCT, {
    input: withGraphqlListingKind(input),
  }).then((data) => mapProduct(data.createProduct));
}

export function updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
  return executeMutation<{ updateProduct: Parameters<typeof mapProduct>[0] }>(UPDATE_PRODUCT, {
    id,
    input: withGraphqlListingKind(input),
  }).then((data) => mapProduct(data.updateProduct));
}

export function deleteProduct(id: string): Promise<boolean> {
  return executeMutation<{ deleteProduct: boolean }>(DELETE_PRODUCT, { id }).then(
    (data) => data.deleteProduct,
  );
}

export function getProductVariantSyncImpact(
  productId: string,
  variants: SyncVariantInput[] | VariantItem[],
): Promise<ProductVariantSyncImpact> {
  return executeQuery<{ productVariantSyncImpact: ProductVariantSyncImpact }>(
    PRODUCT_VARIANT_SYNC_IMPACT,
    {
      productId,
      variants: toSyncVariantGraphqlVariables(variants),
    },
  ).then((data) => data.productVariantSyncImpact);
}

export function syncProductVariants(
  productId: string,
  variants: SyncVariantInput[] | VariantItem[],
): Promise<NonNullable<Product['variants']>> {
  return executeMutation<{
    syncProductVariants: Array<{
      id: string;
      sku: string;
      barcode?: string | null;
      price: number;
      compareAtPrice?: number | null;
      stockQuantity: number;
      optionsJson?: string | null;
    }>;
  }>(SYNC_PRODUCT_VARIANTS, {
    productId,
    variants: toSyncVariantGraphqlVariables(variants),
  }).then((data) =>
    data.syncProductVariants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      barcode: variant.barcode ?? null,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? null,
      stockQuantity: variant.stockQuantity,
      optionsJson: variant.optionsJson,
    })),
  );
}

export function updateProductVariant(
  variantId: string,
  input: { stockQuantity?: number; compareAtPrice?: number | null; priceModifier?: number },
): Promise<NonNullable<Product['variants']>[number]> {
  return executeMutation<{
    updateProductVariant: {
      id: string;
      sku: string;
      barcode?: string | null;
      price: number;
      compareAtPrice?: number | null;
      stockQuantity: number;
      optionsJson?: string | null;
    };
  }>(UPDATE_PRODUCT_VARIANT, {
    variantId,
    input,
  }).then((data) => ({
    id: data.updateProductVariant.id,
    sku: data.updateProductVariant.sku,
    barcode: data.updateProductVariant.barcode ?? null,
    price: data.updateProductVariant.price,
    compareAtPrice: data.updateProductVariant.compareAtPrice ?? null,
    stockQuantity: data.updateProductVariant.stockQuantity,
    optionsJson: data.updateProductVariant.optionsJson,
  }));
}

export function updateProductVariantStock(
  variantId: string,
  stockQuantity: number,
): Promise<NonNullable<Product['variants']>[number]> {
  return updateProductVariant(variantId, { stockQuantity });
}
