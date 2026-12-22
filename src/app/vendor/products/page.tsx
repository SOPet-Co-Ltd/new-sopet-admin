'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { HiOutlinePlus } from 'react-icons/hi2';
import { HelpDeepLink } from '@/components/help/help-deep-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { DataTable, SortableHeader } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { FeatureSpotlight } from '@/components/vendor/product-tour/feature-spotlight';
import { ProductThumbnail } from '@/components/vendor/product-thumbnail';
import { VendorBatchPublishDialog } from '@/components/vendor/vendor-batch-publish-dialog';
import {
  VendorProductFilters,
  type ProductStatusFilter,
} from '@/components/vendor/vendor-product-filters';
import { VendorProductsActionMenu } from '@/components/vendor/vendor-products-action-menu';
import { VendorProductsEmptyState } from '@/components/vendor/vendor-products-empty-state';
import { VendorProductsListSkeleton } from '@/components/vendor/vendor-products-list-skeleton';
import { VendorProductsMobileList } from '@/components/vendor/vendor-products-mobile-list';
import { useDeleteProduct } from '@/hooks/useProductMutations';
import {
  useApprovedBrands,
  useApprovedCategories,
  useApprovedPetTypes,
  useApprovedTags,
} from '@/hooks/useTaxonomy';
import { useIsStoreDeveloper } from '@/hooks/useMembershipRole';
import { useVendorProducts } from '@/hooks/useVendorProducts';
import { getErrorMessage } from '@/lib/api/errors';
import { labelProductStatus } from '@/lib/i18n/th';
import {
  parseEnumParam,
  parseIdParam,
  parseOptionalNumber,
  parsePageParam,
  parseSearchQuery,
  serializeEnumParam,
  serializeIdParam,
  serializeOptionalNumber,
  serializePageParam,
  serializeSearchQuery,
} from '@/lib/navigation/list-query-params';
import { useDebouncedSearchDraft } from '@/lib/navigation/use-debounced-search-draft';
import { useListQueryState, type ListQuerySpec } from '@/lib/navigation/use-list-query-state';
import {
  getProductListPriceLabel,
  getProductListStockTotal,
  getProductListThumbnailUrl,
} from '@/lib/products/list-display';
import {
  createDetailPrefetchHandlers,
  prefetchVendorProductDetail,
} from '@/lib/react-query/prefetch-dashboard-nav';
import { createProductGuideHref, startCreateProductGuide } from '@/lib/vendor/create-product-guide';
import type { Product } from '@/types';

const ALL = 'all';
const SEARCH_DEBOUNCE_MS = 300;
const PRODUCT_STATUS_VALUES = ['all', 'draft', 'published', 'archived'] as const;

const vendorProductsQuerySpec = {
  page: { parse: parsePageParam, serialize: serializePageParam },
  q: { parse: parseSearchQuery, serialize: serializeSearchQuery },
  status: {
    parse: (raw: string | null) =>
      parseEnumParam(raw, PRODUCT_STATUS_VALUES, ALL) as ProductStatusFilter,
    serialize: (value: ProductStatusFilter) => serializeEnumParam(value, ALL),
  },
  category: {
    parse: (raw: string | null) => parseIdParam(raw, ALL),
    serialize: (value: string) => serializeIdParam(value, ALL),
  },
  petType: {
    parse: (raw: string | null) => parseIdParam(raw, ALL),
    serialize: (value: string) => serializeIdParam(value, ALL),
  },
  brand: {
    parse: (raw: string | null) => parseIdParam(raw, ALL),
    serialize: (value: string) => serializeIdParam(value, ALL),
  },
  tag: {
    parse: (raw: string | null) => parseIdParam(raw, ALL),
    serialize: (value: string) => serializeIdParam(value, ALL),
  },
  minPrice: {
    parse: parseOptionalNumber,
    serialize: serializeOptionalNumber,
  },
  maxPrice: {
    parse: parseOptionalNumber,
    serialize: serializeOptionalNumber,
  },
} satisfies ListQuerySpec;

export default function VendorProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [batchPublishOpen, setBatchPublishOpen] = useState(false);
  const [params, setParams] = useListQueryState(vendorProductsQuerySpec);
  const {
    page,
    q: search,
    status,
    category: categoryId,
    petType: petTypeId,
    brand: brandId,
    tag: tagId,
    minPrice,
    maxPrice,
  } = params;
  const [searchInput, setSearchInput] = useDebouncedSearchDraft(
    search,
    (next) => {
      setParams({ q: next });
    },
    SEARCH_DEBOUNCE_MS,
  );

  const { data: categories = [] } = useApprovedCategories();
  const { data: petTypes = [] } = useApprovedPetTypes();
  const { data: brands = [] } = useApprovedBrands();
  const { data: tags = [] } = useApprovedTags();

  // The vendorProducts GraphQL query resolves `category` by slug/name (not id),
  // so the selected category id is mapped to its slug before filtering.
  const categorySlugById = useMemo(
    () => new Map(categories.map((item) => [item.id, item.slug])),
    [categories],
  );

  const queryParams = useMemo(
    () => ({
      search: search || undefined,
      status: status !== ALL ? status : undefined,
      category: categoryId !== ALL ? categorySlugById.get(categoryId) : undefined,
      petTypeIds: petTypeId !== ALL ? [petTypeId] : undefined,
      brandIds: brandId !== ALL ? [brandId] : undefined,
      tag: tagId !== ALL ? tagId : undefined,
      minPrice,
      maxPrice,
      page,
      limit: 10,
    }),
    [
      search,
      status,
      categoryId,
      categorySlugById,
      petTypeId,
      brandId,
      tagId,
      minPrice,
      maxPrice,
      page,
    ],
  );

  const { data, isLoading, error, refetch, isFetching } = useVendorProducts(queryParams);
  const deleteMutation = useDeleteProduct();
  const { isDeveloper } = useIsStoreDeveloper();

  const petTypeNameById = useMemo(
    () => new Map(petTypes.map((item) => [item.id, item.name])),
    [petTypes],
  );
  const brandNameById = useMemo(
    () => new Map(brands.map((item) => [item.id, item.name])),
    [brands],
  );

  const hasActiveFilters =
    Boolean(search) ||
    status !== ALL ||
    categoryId !== ALL ||
    petTypeId !== ALL ||
    brandId !== ALL ||
    tagId !== ALL ||
    minPrice != null ||
    maxPrice != null;

  const clearAllFilters = () => {
    setSearchInput('');
    setParams({
      page: 1,
      q: '',
      status: ALL,
      category: ALL,
      petType: ALL,
      brand: ALL,
      tag: ALL,
      minPrice: undefined,
      maxPrice: undefined,
    });
  };

  const columns = useMemo<ColumnDef<Product>[]>(() => {
    const allColumns: ColumnDef<Product>[] = [
      {
        accessorKey: 'name',
        header: ({ column }) => <SortableHeader column={column}>สินค้า</SortableHeader>,
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <ProductThumbnail
              imageUrl={getProductListThumbnailUrl(row.original)}
              alt={row.original.name}
              size="sm"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.slug}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'สถานะ',
        cell: ({ row }) => (
          <Badge status={row.original.status}>{labelProductStatus(row.original.status)}</Badge>
        ),
      },
      {
        id: 'price',
        header: 'ราคา',
        cell: ({ row }) => (
          <span className="tabular-nums text-sm text-ink">
            {getProductListPriceLabel(row.original)}
          </span>
        ),
        meta: { className: 'hidden sm:table-cell' },
      },
      {
        id: 'stock',
        header: 'สต็อก',
        cell: ({ row }) => {
          const stock = getProductListStockTotal(row.original);
          return (
            <span
              className={
                stock <= 0
                  ? 'text-sm font-medium tabular-nums text-danger'
                  : 'text-sm tabular-nums text-ink'
              }
            >
              {stock}
            </span>
          );
        },
        meta: { className: 'hidden sm:table-cell' },
      },
      {
        accessorKey: 'category',
        header: 'หมวดหมู่',
        cell: ({ row }) => row.original.category ?? '—',
        meta: { className: 'hidden md:table-cell' },
      },
      {
        id: 'petType',
        header: 'ประเภทสัตว์',
        cell: ({ row }) =>
          row.original.petTypeId ? (petTypeNameById.get(row.original.petTypeId) ?? '—') : '—',
        meta: { className: 'hidden lg:table-cell' },
      },
      {
        id: 'brand',
        header: 'แบรนด์',
        cell: ({ row }) =>
          row.original.brandId ? (brandNameById.get(row.original.brandId) ?? '—') : '—',
        meta: { className: 'hidden xl:table-cell' },
      },
      {
        id: 'tags',
        header: 'แท็ก',
        cell: ({ row }) => {
          const productTags = row.original.tags ?? [];
          if (productTags.length === 0) {
            return <span className="text-muted">—</span>;
          }
          return (
            <div className="flex flex-wrap gap-1">
              {productTags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-surface px-1.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
              {productTags.length > 2 ? (
                <span className="text-xs text-muted">+{productTags.length - 2}</span>
              ) : null}
            </div>
          );
        },
        meta: { className: 'hidden xl:table-cell' },
      },
      {
        id: 'variants',
        header: 'ตัวเลือก',
        cell: ({ row }) => (
          <span className="text-sm tabular-nums text-muted">
            {row.original.variants?.length ?? 0}
          </span>
        ),
        meta: { className: 'hidden lg:table-cell' },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <VendorProductsActionMenu
            productId={row.original.id}
            productName={row.original.name}
            isDeleting={deleteMutation.isPending}
            editPrefetchHandlers={createDetailPrefetchHandlers(() =>
              prefetchVendorProductDetail(queryClient, row.original.id),
            )}
            onDelete={async () => {
              await deleteMutation.mutateAsync(row.original.id);
            }}
          />
        ),
        meta: { headerClassName: 'w-12' },
      },
    ];
    return isDeveloper ? allColumns.filter((column) => column.id !== 'actions') : allColumns;
  }, [brandNameById, deleteMutation, isDeveloper, petTypeNameById, queryClient]);

  const pagination = data?.pagination;
  const products = data?.items ?? [];
  const isEmpty = !isLoading && products.length === 0;
  const showEmptyProductsSpotlight = isEmpty && !hasActiveFilters && !error && !isLoading;
  const forceProductsSpotlight = searchParams.get('spotlight') === 'products-empty-add';

  const emptyState = (
    <VendorProductsEmptyState
      mode={hasActiveFilters ? 'filtered' : 'catalog'}
      onClearFilters={hasActiveFilters ? clearAllFilters : undefined}
    />
  );

  return (
    <div>
      {showEmptyProductsSpotlight || forceProductsSpotlight ? (
        <FeatureSpotlight
          featureId="products-empty-add"
          eligible={showEmptyProductsSpotlight || forceProductsSpotlight}
          force={forceProductsSpotlight}
          targetId="products-add-cta"
          title="เพิ่มสินค้าชิ้นแรก"
          body="กดปุ่มนี้เพื่อสร้างสินค้าใหม่ — หรือกด “ไปสร้างสินค้า” เพื่อเริ่มทัวร์แนะนำทีละขั้นจนถึงการตั้งราคาและสต็อก"
          primaryLabel="ไปสร้างสินค้า"
          onForcedDismiss={() => {
            const next = new URLSearchParams(searchParams.toString());
            next.delete('spotlight');
            const query = next.toString();
            router.replace(query ? `/vendor/products?${query}` : '/vendor/products', {
              scroll: false,
            });
          }}
          onCompleted={() => {
            startCreateProductGuide();
            router.push(createProductGuideHref());
          }}
        />
      ) : null}
      <PageHeader
        title="สินค้า"
        description="ดูและจัดการสินค้าในร้าน — สถานะ ราคา และสต็อกที่สแกนได้ทันที"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <HelpDeepLink role="vendor" slug="products" />
            {!isDeveloper ? (
              <>
                <Button type="button" variant="outline" onClick={() => setBatchPublishOpen(true)}>
                  เผยแพร่หลายรายการ
                </Button>
                <Button asChild>
                  <Link href="/vendor/products/new" data-tour-id="products-add-cta">
                    <HiOutlinePlus className="size-4" aria-hidden="true" />
                    เพิ่มสินค้า
                  </Link>
                </Button>
              </>
            ) : null}
          </div>
        }
      />

      <VendorBatchPublishDialog
        open={batchPublishOpen}
        onOpenChange={setBatchPublishOpen}
        onPublished={() => {
          // Leave the draft filter — published rows drop out of that view, which
          // looks like "status didn't change". Show the published list instead.
          setParams({ status: 'published', page: 1 });
        }}
      />

      <div className="mb-6">
        <VendorProductFilters
          leading={
            <Input
              type="search"
              aria-label="ค้นหาสินค้า"
              placeholder="ค้นหาชื่อหรือ slug..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          }
          status={status}
          categoryId={categoryId}
          petTypeId={petTypeId}
          brandId={brandId}
          tagId={tagId}
          minPrice={minPrice}
          maxPrice={maxPrice}
          categories={categories}
          petTypes={petTypes}
          brands={brands}
          tags={tags}
          onStatusChange={(value) => {
            setParams({ status: value });
          }}
          onCategoryChange={(value) => {
            setParams({ category: value });
          }}
          onPetTypeChange={(value) => {
            setParams({ petType: value });
          }}
          onBrandChange={(value) => {
            setParams({ brand: value });
          }}
          onTagChange={(value) => {
            setParams({ tag: value });
          }}
          onPriceRangeChange={(range) => {
            setParams({ minPrice: range.minPrice, maxPrice: range.maxPrice });
          }}
        />
      </div>

      {error ? (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger-bg px-4 py-3"
          role="alert"
        >
          <p className="text-sm text-danger">{getErrorMessage(error, 'โหลดสินค้าไม่สำเร็จ')}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            ลองอีกครั้ง
          </Button>
        </div>
      ) : null}
      {deleteMutation.error ? (
        <p className="mb-4 text-sm text-danger" role="alert">
          {getErrorMessage(deleteMutation.error, 'ลบสินค้าไม่สำเร็จ')}
        </p>
      ) : null}

      {isLoading ? <VendorProductsListSkeleton /> : null}

      {!isLoading && !error ? (
        <>
          {pagination ? (
            <div className="mb-3 flex items-center justify-between gap-3 text-sm">
              <p className="text-muted" aria-live="polite">
                {isEmpty
                  ? hasActiveFilters
                    ? 'ไม่พบรายการที่ตรงเงื่อนไข'
                    : 'ยังไม่มีสินค้า'
                  : `แสดง ${products.length} จาก ${pagination.total} รายการ`}
                {isFetching && !isLoading ? (
                  <span className="ml-2 text-xs text-muted">กำลังอัปเดต…</span>
                ) : null}
              </p>
            </div>
          ) : null}

          {isEmpty ? (
            emptyState
          ) : (
            <>
              <VendorProductsMobileList
                products={products}
                emptyState={emptyState}
                isDeleting={deleteMutation.isPending}
                petTypeNameById={petTypeNameById}
                brandNameById={brandNameById}
                onProductClick={(product) => router.push(`/vendor/products/${product.id}`)}
                onProductPrefetch={(product) =>
                  prefetchVendorProductDetail(queryClient, product.id)
                }
                editPrefetchHandlers={(productId) =>
                  createDetailPrefetchHandlers(() =>
                    prefetchVendorProductDetail(queryClient, productId),
                  )
                }
                onDelete={async (productId) => {
                  await deleteMutation.mutateAsync(productId);
                }}
              />
              <div className="hidden md:block">
                <DataTable
                  columns={columns}
                  data={products}
                  emptyMessage="ไม่พบสินค้า"
                  onRowClick={(product) => router.push(`/vendor/products/${product.id}`)}
                  onRowMouseEnter={(product) =>
                    prefetchVendorProductDetail(queryClient, product.id)
                  }
                />
              </div>
            </>
          )}

          {pagination && pagination.totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted">
              <span>
                หน้า {pagination.page} จาก {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setParams((prev) => ({ page: prev.page - 1 }))}
                >
                  ก่อนหน้า
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setParams((prev) => ({ page: prev.page + 1 }))}
                >
                  ถัดไป
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
