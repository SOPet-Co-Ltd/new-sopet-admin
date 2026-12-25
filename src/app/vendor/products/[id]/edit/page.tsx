'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HiArrowLeft } from 'react-icons/hi2';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ProductPublishPanel } from '@/components/vendor/product-publish-panel';
import { BrandField, PetTypeField } from '@/components/vendor/pet-type-brand-fields';
import { CategoryField, TagsField } from '@/components/vendor/taxonomy-fields';
import { ProductImagesManager } from '@/components/vendor/product-images-manager';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/components/ui/card';
import { UnderlineTabs } from '@/components/ui/tabs';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProductDescriptionEditor } from '@/components/vendor/product-description-editor';
import { ProductListingKindField } from '@/components/vendor/product-listing-kind-field';
import { PRODUCT_LISTING_KIND_NORMAL, type ProductListingKind } from '@/lib/products/listing-kind';
import { Textarea } from '@/components/ui/textarea';
import { useProduct } from '@/hooks/useProduct';
import { useDeleteProduct, usePublishProduct, useUpdateProduct } from '@/hooks/useProductMutations';
import { useMyStoreShippingOptions } from '@/hooks/useShipping';
import { buildLivePublishChecklist } from '@/lib/products/publish-checklist';
import { productFormSchema, type ProductFormValues } from '@/lib/validations';
import type { ProductStatus, UpdateProductInput } from '@/types';
import { EditProductSkeleton } from './edit-product-skeleton';
import { getErrorMessage } from '@/lib/api/errors';

const TAXONOMY_DEBOUNCE_MS = 500;
const SECTION_SAVED_MS = 2500;

function toDateInputValue(value?: string | null): string {
  if (!value) return '';
  return value.slice(0, 10);
}

function statusOptionsFor(current: ProductStatus): ProductStatus[] {
  if (current === 'published') {
    return ['published', 'draft', 'archived'];
  }
  if (current === 'archived') {
    return ['archived', 'draft'];
  }
  return ['draft', 'archived'];
}

function serializeTaxonomy(values: {
  categoryId?: string;
  petTypeId?: string;
  brandId?: string;
  tagIds?: string[];
}): string {
  return JSON.stringify({
    categoryId: values.categoryId ?? '',
    petTypeId: values.petTypeId ?? '',
    brandId: values.brandId ?? '',
    tagIds: values.tagIds ?? [],
  });
}

type TaxonomySnapshot = {
  categoryId: string;
  petTypeId: string;
  brandId: string;
  tagIds: string[];
};

function parseTaxonomyBaseline(baseline: string | null): TaxonomySnapshot | null {
  if (!baseline) return null;
  return JSON.parse(baseline) as TaxonomySnapshot;
}

function tagIdsKey(tagIds: string[]): string {
  return [...tagIds].sort().join(',');
}

function buildTaxonomyPatch(
  current: {
    categoryId?: string;
    petTypeId?: string;
    brandId?: string;
    tagIds?: string[];
  },
  baseline: TaxonomySnapshot | null,
): UpdateProductInput {
  const input: UpdateProductInput = {};
  const categoryId = current.categoryId ?? '';
  const petTypeId = current.petTypeId ?? '';
  const brandId = current.brandId ?? '';
  const tagIds = current.tagIds ?? [];

  if (!baseline) {
    if (categoryId) input.categoryId = categoryId;
    if (petTypeId) input.petTypeId = petTypeId;
    if (brandId) input.brandId = brandId;
    if (tagIds.length > 0) input.tagIds = tagIds;
    return input;
  }

  if (categoryId !== baseline.categoryId) {
    input.categoryId = categoryId;
  }
  if (petTypeId !== baseline.petTypeId) {
    input.petTypeId = petTypeId;
  }
  if (brandId !== baseline.brandId) {
    input.brandId = brandId;
  }
  if (tagIdsKey(tagIds) !== tagIdsKey(baseline.tagIds)) {
    input.tagIds = tagIds;
  }

  return input;
}

type TaxonomySaveState = 'idle' | 'saving' | 'saved' | 'error';
type SectionSaveState = 'idle' | 'saved';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const router = useRouter();
  const { data: product, isLoading, error } = useProduct(productId);
  const { data: shippingOptions = [], isLoading: shippingLoading } = useMyStoreShippingOptions();
  const updateBasicMutation = useUpdateProduct();
  const updatePricingMutation = useUpdateProduct();
  const updateExtrasMutation = useUpdateProduct();
  const updateTaxonomyMutation = useUpdateProduct();
  const updateStatusMutation = useUpdateProduct();
  const publishMutation = usePublishProduct();
  const deleteMutation = useDeleteProduct();
  const saveTaxonomy = updateTaxonomyMutation.mutateAsync;

  const [taxonomySaveState, setTaxonomySaveState] = useState<TaxonomySaveState>('idle');
  const [basicSaveState, setBasicSaveState] = useState<SectionSaveState>('idle');
  const [pricingSaveState, setPricingSaveState] = useState<SectionSaveState>('idle');
  const [extrasSaveState, setExtrasSaveState] = useState<SectionSaveState>('idle');
  const initializedProductIdRef = useRef<string | null>(null);
  const taxonomyBaselineRef = useRef<string | null>(null);
  const [taxonomyAutosaveReady, setTaxonomyAutosaveReady] = useState(false);
  const basicSavedTimerRef = useRef<number | null>(null);
  const pricingSavedTimerRef = useRef<number | null>(null);
  const extrasSavedTimerRef = useRef<number | null>(null);
  const taxonomySaveTimerRef = useRef<number | null>(null);
  const [taxonomyFieldsReady, setTaxonomyFieldsReady] = useState(false);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      description: '',
      basePrice: 0,
      compareAtPrice: null,
      warning: '',
      expiryDate: '',
      categoryId: '',
      petTypeId: '',
      brandId: '',
      tagIds: [],
      listingKind: PRODUCT_LISTING_KIND_NORMAL,
      status: 'draft',
      newImageUrl: '',
    },
  });

  useEffect(() => {
    if (!product) {
      setTaxonomyFieldsReady(false);
      return;
    }
    if (initializedProductIdRef.current === product.id) {
      setTaxonomyFieldsReady(true);
      return;
    }

    setTaxonomyFieldsReady(false);
    form.reset({
      name: product.name,
      description: product.description ?? '',
      basePrice: product.basePrice,
      compareAtPrice: product.compareAtPrice ?? null,
      warning: product.warning ?? '',
      expiryDate: toDateInputValue(product.expiryDate),
      categoryId: product.categoryId ?? '',
      petTypeId: product.petTypeId ?? '',
      brandId: product.brandId ?? '',
      tagIds: product.tagIds ?? [],
      listingKind:
        (product.listingKind as ProductListingKind | undefined) ?? PRODUCT_LISTING_KIND_NORMAL,
      status: (product.status as ProductFormValues['status']) ?? 'draft',
      newImageUrl: '',
    });
    initializedProductIdRef.current = product.id;
    taxonomyBaselineRef.current = serializeTaxonomy({
      categoryId: product.categoryId ?? '',
      petTypeId: product.petTypeId ?? '',
      brandId: product.brandId ?? '',
      tagIds: product.tagIds ?? [],
    });
    setTaxonomyFieldsReady(true);
  }, [form, product]);

  useEffect(() => {
    if (!product?.id) return;

    setTaxonomyAutosaveReady(false);
    const readyTimer = window.setTimeout(() => {
      setTaxonomyAutosaveReady(true);
    }, 0);
    return () => window.clearTimeout(readyTimer);
  }, [product?.id]);

  const watchedName = form.watch('name');
  const watchedCategoryId = useWatch({
    control: form.control,
    name: 'categoryId',
    defaultValue: '',
  });
  const watchedPetTypeId = useWatch({
    control: form.control,
    name: 'petTypeId',
    defaultValue: '',
  });
  const watchedBrandId = useWatch({
    control: form.control,
    name: 'brandId',
    defaultValue: '',
  });
  const watchedTagIds = useWatch({
    control: form.control,
    name: 'tagIds',
    defaultValue: [],
  });
  const watchedStatus = form.watch('status');

  const flushTaxonomyAutosave = useCallback(async () => {
    if (!product?.id || !taxonomyAutosaveReady) return;

    const values = form.getValues();
    const snapshot = serializeTaxonomy({
      categoryId: values.categoryId,
      petTypeId: values.petTypeId,
      brandId: values.brandId,
      tagIds: values.tagIds,
    });
    if (snapshot === taxonomyBaselineRef.current) return;

    const baseline = parseTaxonomyBaseline(taxonomyBaselineRef.current);
    const patch = buildTaxonomyPatch(
      {
        categoryId: values.categoryId,
        petTypeId: values.petTypeId,
        brandId: values.brandId,
        tagIds: values.tagIds,
      },
      baseline,
    );
    if (Object.keys(patch).length === 0) return;

    setTaxonomySaveState('saving');
    try {
      await saveTaxonomy({
        id: product.id,
        input: patch,
      });
      taxonomyBaselineRef.current = snapshot;
      setTaxonomySaveState('saved');
    } catch {
      setTaxonomySaveState('error');
    }
  }, [form, product?.id, saveTaxonomy, taxonomyAutosaveReady]);

  const scheduleTaxonomyAutosave = useCallback(() => {
    if (taxonomySaveTimerRef.current != null) {
      window.clearTimeout(taxonomySaveTimerRef.current);
    }
    taxonomySaveTimerRef.current = window.setTimeout(() => {
      taxonomySaveTimerRef.current = null;
      void flushTaxonomyAutosave();
    }, TAXONOMY_DEBOUNCE_MS);
  }, [flushTaxonomyAutosave]);

  useEffect(
    () => () => {
      if (taxonomySaveTimerRef.current != null) {
        window.clearTimeout(taxonomySaveTimerRef.current);
      }
    },
    [],
  );

  function flashSectionSaved(
    setState: (state: SectionSaveState) => void,
    timerRef: { current: number | null },
  ) {
    setState('saved');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setState('idle');
      timerRef.current = null;
    }, SECTION_SAVED_MS);
  }

  async function saveBasicInfo() {
    if (!product) return;
    const valid = await form.trigger(['name', 'description']);
    if (!valid) return;
    const values = form.getValues();
    setBasicSaveState('idle');
    try {
      await updateBasicMutation.mutateAsync({
        id: product.id,
        input: {
          name: values.name,
          description: values.description || undefined,
        },
      });
      flashSectionSaved(setBasicSaveState, basicSavedTimerRef);
    } catch {
      // surfaced via mutation state
    }
  }

  async function savePricing() {
    if (!product) return;
    const valid = await form.trigger(['compareAtPrice']);
    if (!valid) return;
    const values = form.getValues();
    setPricingSaveState('idle');
    try {
      await updatePricingMutation.mutateAsync({
        id: product.id,
        input: {
          // Always send so clearing the field removes the storefront discount badge.
          compareAtPrice: values.compareAtPrice ?? null,
        },
      });
      flashSectionSaved(setPricingSaveState, pricingSavedTimerRef);
    } catch {
      // surfaced via mutation state
    }
  }

  async function saveExtras() {
    if (!product) return;
    const valid = await form.trigger(['warning', 'expiryDate', 'listingKind']);
    if (!valid) return;
    const values = form.getValues();
    setExtrasSaveState('idle');
    try {
      await updateExtrasMutation.mutateAsync({
        id: product.id,
        input: {
          warning: values.warning || undefined,
          expiryDate: values.expiryDate || undefined,
          listingKind: values.listingKind,
        },
      });
      flashSectionSaved(setExtrasSaveState, extrasSavedTimerRef);
    } catch {
      // surfaced via mutation state
    }
  }

  async function handleStatusChange(status: ProductStatus) {
    form.setValue('status', status);
    if (!product || status === product.status || status === 'published') return;
    try {
      await updateStatusMutation.mutateAsync({
        id: product.id,
        input: { status },
      });
    } catch {
      // surfaced via mutation state
    }
  }

  async function handlePublish() {
    if (!product) return;
    try {
      await publishMutation.mutateAsync(product.id);
      form.setValue('status', 'published');
    } catch {
      // surfaced via mutation state
    }
  }

  const liveChecklist = useMemo(() => {
    if (!product) return null;
    return buildLivePublishChecklist(product, {
      name: watchedName,
      categoryId: watchedCategoryId,
      petTypeId: watchedPetTypeId,
      hasShipping: shippingOptions.length > 0,
    });
  }, [product, watchedName, watchedCategoryId, watchedPetTypeId, shippingOptions.length]);

  if (isLoading) {
    return <EditProductSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="space-y-4" role="alert">
        <p className="text-sm text-danger">{getErrorMessage(error, 'ไม่พบสินค้า')}</p>
        <Link
          href="/vendor/products"
          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-brand focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <HiArrowLeft className="size-3.5" aria-hidden="true" />
          กลับไปรายการสินค้า
        </Link>
      </div>
    );
  }

  const anyPending =
    updateBasicMutation.isPending ||
    updatePricingMutation.isPending ||
    updateExtrasMutation.isPending ||
    updateTaxonomyMutation.isPending ||
    updateStatusMutation.isPending ||
    publishMutation.isPending ||
    deleteMutation.isPending;
  const productStatus = (product.status as ProductStatus) ?? 'draft';
  const formStatus = (watchedStatus as ProductStatus | undefined) ?? productStatus;
  const selectableStatuses = statusOptionsFor(productStatus);
  const canPublish =
    formStatus === 'draft' && !!liveChecklist?.canPublish && !publishMutation.isPending;
  const pageError = updateStatusMutation.error ?? publishMutation.error ?? deleteMutation.error;
  const descriptionError = form.formState.errors.description?.message;

  return (
    <div>
      <PageHeader
        title={product.name}
        description="แก้ไขข้อมูลสินค้า รูปภาพ และราคา"
        back={
          <Link
            href={`/vendor/products/${productId}`}
            className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-brand focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <HiArrowLeft className="size-3.5" aria-hidden="true" />
            กลับไปรายละเอียดสินค้า
          </Link>
        }
        tabs={
          <UnderlineTabs
            ariaLabel="เมนูสินค้า"
            activeId="edit"
            tabs={[
              { id: 'overview', label: 'ภาพรวม', href: `/vendor/products/${productId}` },
              { id: 'edit', label: 'แก้ไขข้อมูล', href: `/vendor/products/${productId}/edit` },
              {
                id: 'variants',
                label: 'ตัวเลือกสินค้า',
                href: `/vendor/products/${productId}/variants`,
              },
              {
                id: 'stock',
                label: 'จัดการสต็อก',
                href: `/vendor/products/${productId}/stock`,
              },
            ]}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-6 lg:order-1">
          <Card>
            <CardHeader>
              <h2 className="text-balance font-display font-medium text-ink">ข้อมูลพื้นฐาน</h2>
              <p className="mt-1 text-sm text-muted">
                ชื่อและรายละเอียดสินค้าที่ลูกค้าจะเห็นบนหน้าร้าน
              </p>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <Label htmlFor="name" required>
                  ชื่อสินค้า
                </Label>
                <Input
                  id="name"
                  placeholder="อาหารสุนัขออร์แกนิก 5 กก."
                  disabled={updateBasicMutation.isPending || deleteMutation.isPending}
                  aria-invalid={!!form.formState.errors.name}
                  aria-describedby={form.formState.errors.name ? 'name-error' : undefined}
                  {...form.register('name')}
                  className="mt-1.5"
                />
                {form.formState.errors.name ? (
                  <p id="name-error" className="mt-1 text-xs text-danger" role="alert">
                    {form.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <ProductDescriptionEditor
                    id="description"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="อธิบายสินค้า..."
                    disabled={anyPending}
                    aria-invalid={!!descriptionError}
                    aria-describedby={descriptionError ? 'description-error' : undefined}
                  />
                )}
              />
              {descriptionError ? (
                <p id="description-error" className="-mt-2 text-xs text-danger" role="alert">
                  {descriptionError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                {updateBasicMutation.error ? (
                  <p className="mr-auto text-xs text-danger" role="alert">
                    {getErrorMessage(updateBasicMutation.error, 'บันทึกไม่สำเร็จ')}
                  </p>
                ) : basicSaveState === 'saved' ? (
                  <p className="mr-auto text-xs text-success" role="status" aria-live="polite">
                    บันทึกแล้ว
                  </p>
                ) : null}
                <Button
                  type="button"
                  onClick={() => void saveBasicInfo()}
                  disabled={updateBasicMutation.isPending || deleteMutation.isPending}
                  aria-busy={updateBasicMutation.isPending}
                >
                  {updateBasicMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกส่วนนี้'}
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-balance font-display font-medium text-ink">รูปภาพสินค้า</h2>
              <p className="mt-1 text-sm text-muted">
                รูปแรก (หรือรูปที่ตั้งเป็นหน้าปก) จะแสดงเป็นภาพหลัก
              </p>
            </CardHeader>
            <CardBody>
              <ProductImagesManager product={product} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-balance font-display font-medium text-ink">ราคาขีดฆ่า</h2>
              <p className="mt-1 text-sm text-muted">
                ราคาเดิมถาวรระดับสินค้า (ไม่แยก SKU) — ส่วนลดตามช่วงเวลาให้ตั้งที่แคมเปญ
              </p>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="max-w-xs">
                <Label htmlFor="compareAtPrice">ราคาขีดฆ่า (บาท)</Label>
                <Controller
                  name="compareAtPrice"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      id="compareAtPrice"
                      type="number"
                      min={0}
                      step="0.01"
                      inputMode="decimal"
                      placeholder="เช่น 1000"
                      disabled={updatePricingMutation.isPending || deleteMutation.isPending}
                      aria-invalid={!!form.formState.errors.compareAtPrice}
                      aria-describedby={
                        form.formState.errors.compareAtPrice
                          ? 'compareAtPrice-error'
                          : 'compareAtPrice-hint'
                      }
                      value={field.value ?? ''}
                      onChange={(event) => {
                        const raw = event.target.value;
                        field.onChange(raw === '' ? null : Number(raw));
                      }}
                      onBlur={field.onBlur}
                      className="mt-1.5"
                    />
                  )}
                />
                {form.formState.errors.compareAtPrice ? (
                  <p id="compareAtPrice-error" className="mt-1 text-xs text-danger" role="alert">
                    {form.formState.errors.compareAtPrice.message}
                  </p>
                ) : (
                  <p id="compareAtPrice-hint" className="mt-1 text-xs text-muted">
                    เว้นว่างเพื่อไม่แสดงส่วนลด — ราคาขายตั้งที่หน้ารายการตัวเลือก
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                {updatePricingMutation.error ? (
                  <p className="mr-auto text-xs text-danger" role="alert">
                    {getErrorMessage(updatePricingMutation.error, 'บันทึกไม่สำเร็จ')}
                  </p>
                ) : pricingSaveState === 'saved' ? (
                  <p className="mr-auto text-xs text-success" role="status" aria-live="polite">
                    บันทึกแล้ว
                  </p>
                ) : null}
                <Button
                  type="button"
                  onClick={() => void savePricing()}
                  disabled={updatePricingMutation.isPending || deleteMutation.isPending}
                  aria-busy={updatePricingMutation.isPending}
                >
                  {updatePricingMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกส่วนนี้'}
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-balance font-display font-medium text-ink">การจัดหมวดหมู่</h2>
                  <p className="mt-1 text-sm text-muted">บันทึกอัตโนมัติเมื่อมีการเปลี่ยนแปลง</p>
                </div>
                {taxonomySaveState === 'saving' ? (
                  <p className="text-xs text-muted" aria-live="polite">
                    กำลังบันทึก...
                  </p>
                ) : null}
                {taxonomySaveState === 'saved' ? (
                  <p className="text-xs text-success" aria-live="polite">
                    บันทึกแล้ว
                  </p>
                ) : null}
                {taxonomySaveState === 'error' ? (
                  <p className="text-xs text-danger" role="alert">
                    บันทึกหมวดหมู่ไม่สำเร็จ
                  </p>
                ) : null}
              </div>
            </CardHeader>
            <CardBody>
              {taxonomyFieldsReady ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="categoryId"
                    control={form.control}
                    render={({ field }) => (
                      <CategoryField
                        value={field.value ?? ''}
                        onChange={(categoryId) => {
                          field.onChange(categoryId);
                          scheduleTaxonomyAutosave();
                        }}
                      />
                    )}
                  />
                  <Controller
                    name="petTypeId"
                    control={form.control}
                    render={({ field }) => (
                      <PetTypeField
                        value={field.value ?? ''}
                        onChange={(petTypeId) => {
                          field.onChange(petTypeId);
                          scheduleTaxonomyAutosave();
                        }}
                      />
                    )}
                  />
                  <Controller
                    name="brandId"
                    control={form.control}
                    render={({ field }) => (
                      <BrandField
                        value={field.value ?? ''}
                        onChange={(brandId) => {
                          field.onChange(brandId);
                          scheduleTaxonomyAutosave();
                        }}
                      />
                    )}
                  />
                  <Controller
                    name="tagIds"
                    control={form.control}
                    render={({ field }) => (
                      <TagsField
                        value={field.value ?? []}
                        onChange={(tagIds) => {
                          field.onChange(tagIds);
                          scheduleTaxonomyAutosave();
                        }}
                      />
                    )}
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">กำลังโหลดหมวดหมู่...</p>
              )}
            </CardBody>
          </Card>

          <details className="group rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface/40">
              <div>
                <h2 className="text-balance font-display font-medium text-ink">
                  รายละเอียดเพิ่มเติม (ไม่บังคับ)
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  ประเภทการแสดง คำเตือน และวันหมดอายุ — คลิกเพื่อเปิดแก้ไข
                </p>
              </div>
              <span className="shrink-0 text-xs font-medium text-muted group-open:hidden">
                แสดง
              </span>
              <span className="hidden shrink-0 text-xs font-medium text-muted group-open:inline">
                ซ่อน
              </span>
            </summary>
            <div className="space-y-4 border-t border-border p-5">
              <Controller
                name="listingKind"
                control={form.control}
                render={({ field }) => (
                  <ProductListingKindField
                    value={field.value ?? PRODUCT_LISTING_KIND_NORMAL}
                    onChange={field.onChange}
                    disabled={updateExtrasMutation.isPending || deleteMutation.isPending}
                  />
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="warning">คำเตือน</Label>
                  <Textarea
                    id="warning"
                    placeholder="ข้อความเตือนสำหรับลูกค้า (ถ้ามี)"
                    disabled={updateExtrasMutation.isPending || deleteMutation.isPending}
                    aria-invalid={!!form.formState.errors.warning}
                    aria-describedby={form.formState.errors.warning ? 'warning-error' : undefined}
                    {...form.register('warning')}
                    className="mt-1.5"
                  />
                  {form.formState.errors.warning ? (
                    <p id="warning-error" className="mt-1 text-xs text-danger" role="alert">
                      {form.formState.errors.warning.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <Label htmlFor="expiryDate">วันหมดอายุ</Label>
                  <Controller
                    name="expiryDate"
                    control={form.control}
                    render={({ field }) => (
                      <DateTimePicker
                        id="expiryDate"
                        mode="date"
                        value={field.value ?? ''}
                        onChange={field.onChange}
                        placeholder="เลือกวันหมดอายุ"
                        disabled={updateExtrasMutation.isPending || deleteMutation.isPending}
                        className="mt-1.5"
                      />
                    )}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                {updateExtrasMutation.error ? (
                  <p className="mr-auto text-xs text-danger" role="alert">
                    {getErrorMessage(updateExtrasMutation.error, 'บันทึกไม่สำเร็จ')}
                  </p>
                ) : extrasSaveState === 'saved' ? (
                  <p className="mr-auto text-xs text-success" role="status" aria-live="polite">
                    บันทึกแล้ว
                  </p>
                ) : null}
                <Button
                  type="button"
                  onClick={() => void saveExtras()}
                  disabled={updateExtrasMutation.isPending || deleteMutation.isPending}
                  aria-busy={updateExtrasMutation.isPending}
                >
                  {updateExtrasMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกส่วนนี้'}
                </Button>
              </div>
            </div>
          </details>
        </div>

        <div className="space-y-6 lg:sticky lg:top-4 lg:order-2 lg:self-start">
          <ProductPublishPanel
            status={formStatus}
            selectableStatuses={selectableStatuses}
            onStatusChange={(status) => void handleStatusChange(status)}
            checklist={liveChecklist}
            checklistLoading={shippingLoading}
            canPublish={canPublish}
            onPublish={() => void handlePublish()}
            publishPending={publishMutation.isPending}
            statusDisabled={updateStatusMutation.isPending || deleteMutation.isPending}
          />

          <details className="group rounded-xl border border-danger/25 bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-sm font-medium text-danger transition-colors hover:bg-danger-bg/30">
              <span>โซนอันตราย</span>
              <span className="text-xs font-normal text-muted group-open:hidden">เปิดดู</span>
              <span className="hidden text-xs font-normal text-muted group-open:inline">ซ่อน</span>
            </summary>
            <div className="space-y-3 border-t border-danger/20 p-5">
              <p className="text-sm text-muted">
                การลบสินค้าไม่สามารถย้อนกลับได้ ตัวเลือก รูปภาพ และข้อมูลที่เกี่ยวข้องจะถูกลบไปด้วย
              </p>
              <ConfirmDeleteButton
                confirmLabel={product.name}
                title="ลบสินค้า"
                confirmButtonLabel="ลบสินค้า"
                variant="destructive"
                size="default"
                disabled={anyPending}
                isDeleting={deleteMutation.isPending}
                onConfirm={async () => {
                  await deleteMutation.mutateAsync(product.id);
                  router.push('/vendor/products');
                }}
              >
                ลบสินค้า
              </ConfirmDeleteButton>
            </div>
          </details>
        </div>
      </div>

      {pageError ? (
        <p className="mt-6 text-sm text-danger" role="alert">
          {getErrorMessage(pageError, 'ดำเนินการไม่สำเร็จ')}
        </p>
      ) : null}
    </div>
  );
}
