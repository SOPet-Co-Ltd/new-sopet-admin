'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { HiMagnifyingGlass } from 'react-icons/hi2';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useAdminProductKeywordLookup,
  useCreateSearchKeywordRule,
  useDeleteSearchKeywordRule,
  useReapplySearchKeywords,
  useSearchKeywordRules,
  useUpdateProductSearchKeywords,
  useUpdateSearchKeywordRule,
} from '@/hooks/useSearchAdmin';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api/errors';
import { ProductListingKindField } from '@/components/vendor/product-listing-kind-field';
import { useProduct } from '@/hooks/useProduct';
import { useUpdateProduct } from '@/hooks/useProductMutations';
import { PRODUCT_LISTING_KIND_NORMAL, type ProductListingKind } from '@/lib/products/listing-kind';

export default function AdminSearchKeywordsPage() {
  const { data: rules = [], isLoading, error } = useSearchKeywordRules();
  const createMutation = useCreateSearchKeywordRule();
  const updateMutation = useUpdateSearchKeywordRule();
  const deleteMutation = useDeleteSearchKeywordRule();
  const reapplyMutation = useReapplySearchKeywords();
  const updateProductMutation = useUpdateProductSearchKeywords();
  const updateListingKindMutation = useUpdateProduct();

  const [keywordInput, setKeywordInput] = useState('');
  const [matchTermsInput, setMatchTermsInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editKeyword, setEditKeyword] = useState('');
  const [editMatchTerms, setEditMatchTerms] = useState('');
  const [editRuleError, setEditRuleError] = useState<string | null>(null);
  const [savingEditRuleId, setSavingEditRuleId] = useState<string | null>(null);
  const [reapplyMessage, setReapplyMessage] = useState<string | null>(null);

  const [productQuery, setProductQuery] = useState('');
  const lookupQuery = productQuery.trim().length >= 2 ? productQuery.trim() : '';
  const { data: productHits = [], isFetching: isLookingUp } =
    useAdminProductKeywordLookup(lookupQuery);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [selectedProductLearned, setSelectedProductLearned] = useState<string[]>([]);
  const [productFormError, setProductFormError] = useState<string | null>(null);
  const [productFormSuccess, setProductFormSuccess] = useState<string | null>(null);
  const [listingKindDraft, setListingKindDraft] = useState<ProductListingKind>(
    PRODUCT_LISTING_KIND_NORMAL,
  );
  const [listingKindMessage, setListingKindMessage] = useState<string | null>(null);

  const { data: selectedProductDetail } = useProduct(selectedProductId ?? '');

  useEffect(() => {
    const kind = selectedProductDetail?.listingKind;
    setListingKindDraft(
      kind === 'special' || kind === 'normal' ? kind : PRODUCT_LISTING_KIND_NORMAL,
    );
  }, [selectedProductDetail?.listingKind, selectedProductId]);

  const activeKeywords = useMemo(
    () => rules.filter((rule) => rule.isActive).map((rule) => rule.keyword),
    [rules],
  );

  const activeCount = rules.filter((rule) => rule.isActive).length;

  const productKeywordChoices = useMemo(() => {
    const merged = new Set([...activeKeywords, ...selectedProductLearned]);
    return [...merged].sort((a, b) => a.localeCompare(b, 'th'));
  }, [activeKeywords, selectedProductLearned]);

  const handleCreateRule = async () => {
    setFormError(null);
    setFormSuccess(null);
    const matchTerms = matchTermsInput
      .split(',')
      .map((term) => term.trim())
      .filter(Boolean);

    if (!keywordInput.trim()) {
      setFormError('กรุณากรอกคำที่ลูกค้าพิมพ์');
      return;
    }

    try {
      await createMutation.mutateAsync({
        keyword: keywordInput.trim(),
        matchTerms,
        isActive: true,
      });
      setKeywordInput('');
      setMatchTermsInput('');
      setFormSuccess('เพิ่มกฎติดคำแล้ว');
    } catch (mutationError) {
      setFormError(getErrorMessage(mutationError, 'บันทึกไม่สำเร็จ'));
    }
  };

  const startEditRule = (rule: (typeof rules)[number]) => {
    setEditRuleError(null);
    setEditingRuleId(rule.id);
    setEditKeyword(rule.keyword);
    setEditMatchTerms(rule.matchTerms.join(', '));
  };

  const cancelEditRule = () => {
    setEditRuleError(null);
    setEditingRuleId(null);
    setEditKeyword('');
    setEditMatchTerms('');
  };

  const handleSaveEditRule = async (ruleId: string) => {
    setEditRuleError(null);
    const matchTerms = editMatchTerms
      .split(',')
      .map((term) => term.trim())
      .filter(Boolean);

    if (!editKeyword.trim()) {
      setEditRuleError('กรุณากรอกคำที่ลูกค้าพิมพ์');
      return;
    }

    setSavingEditRuleId(ruleId);
    try {
      await updateMutation.mutateAsync({
        id: ruleId,
        input: { keyword: editKeyword.trim(), matchTerms },
      });
      cancelEditRule();
    } catch (mutationError) {
      setEditRuleError(getErrorMessage(mutationError, 'บันทึกไม่สำเร็จ'));
    } finally {
      setSavingEditRuleId(null);
    }
  };

  const handleReapply = async () => {
    setReapplyMessage(null);
    try {
      const result = await reapplyMutation.mutateAsync();
      setReapplyMessage(`อัปเดตคำค้นบนสินค้าแล้ว ${result.updated.toLocaleString('th-TH')} รายการ`);
    } catch (mutationError) {
      setReapplyMessage(getErrorMessage(mutationError, 'ดำเนินการไม่สำเร็จ'));
    }
  };

  const selectProduct = (productId: string, keywords: string[], learned: string[] = []) => {
    setSelectedProductId(productId);
    setSelectedKeywords(keywords);
    setSelectedProductLearned(learned);
    setProductFormError(null);
    setProductFormSuccess(null);
  };

  const toggleProductKeyword = (keyword: string) => {
    setProductFormError(null);
    setProductFormSuccess(null);
    setSelectedKeywords((current) =>
      current.includes(keyword) ? current.filter((k) => k !== keyword) : [...current, keyword],
    );
  };

  const handleSaveListingKind = async () => {
    if (!selectedProductId) {
      return;
    }
    setListingKindMessage(null);
    try {
      await updateListingKindMutation.mutateAsync({
        id: selectedProductId,
        input: { listingKind: listingKindDraft },
      });
      setListingKindMessage('บันทึกประเภทการแสดงสินค้าแล้ว');
    } catch (mutationError) {
      setListingKindMessage(getErrorMessage(mutationError, 'บันทึกไม่สำเร็จ'));
    }
  };

  const handleSaveProductKeywords = async () => {
    if (!selectedProductId) {
      return;
    }
    setProductFormError(null);
    setProductFormSuccess(null);
    try {
      await updateProductMutation.mutateAsync({
        productId: selectedProductId,
        keywords: selectedKeywords,
      });
      setProductFormSuccess('บันทึกคำค้นของสินค้าแล้ว');
    } catch (mutationError) {
      setProductFormError(getErrorMessage(mutationError, 'บันทึกไม่สำเร็จ'));
    }
  };

  return (
    <div className="min-w-0 space-y-10">
      <PageHeader
        title="ติดคำบนสินค้า"
        description="บันทึกคำที่ลูกค้าพิมพ์ไว้บนสินค้าที่ชื่อหรือรายละเอียดมีคำที่กำหนด — ลูกค้ายังพิมพ์คำเดิม"
      />

      <p className="-mt-6 text-sm text-pretty text-muted-foreground">
        <span className="font-medium text-ink">ใช้เมื่อ: </span>
        ชื่อสินค้าไม่มีคำที่ลูกค้าใช้ค้น
      </p>
      <p className="text-sm text-pretty text-muted-foreground">
        <span className="font-medium text-ink">ตัวอย่าง: </span>
        สินค้าที่มี <span className="text-ink">bravecto</span> ในชื่อ → ติดคำว่า{' '}
        <span className="text-ink">ยาเห็บ</span>
      </p>
      <p className="text-sm text-pretty text-muted-foreground">
        คำที่ลูกค้าพิมพ์เป็นคนละคำกับชื่อสินค้าทั้งร้าน →{' '}
        <Link
          href="/admin/search/synonyms"
          className="font-medium text-secondary transition-colors hover:text-secondary-hover focus-visible:outline-none focus-visible:underline"
        >
          ขยายคำค้น
        </Link>
      </p>

      <section aria-labelledby="keyword-create-heading" className="min-w-0">
        <Card>
          <CardHeader>
            <h2 id="keyword-create-heading" className="font-medium text-ink">
              เพิ่มกฎติดคำ
            </h2>
            <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
              คำที่ลูกค้าพิมพ์จะถูกบันทึกลงสินค้าที่ชื่อหรือรายละเอียดมีคำในช่องขวา
            </p>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="keyword-main">คำที่ลูกค้าพิมพ์</Label>
                <Input
                  id="keyword-main"
                  value={keywordInput}
                  onChange={(event) => {
                    setFormError(null);
                    setFormSuccess(null);
                    setKeywordInput(event.target.value);
                  }}
                  placeholder="ยาเห็บ"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keyword-match-terms">คำที่อยู่ในชื่อหรือรายละเอียดสินค้า</Label>
                <Input
                  id="keyword-match-terms"
                  value={matchTermsInput}
                  onChange={(event) => {
                    setFormError(null);
                    setFormSuccess(null);
                    setMatchTermsInput(event.target.value);
                  }}
                  placeholder="bravecto, nexgard, เห็บ"
                  aria-describedby="keyword-match-terms-hint"
                />
                <p id="keyword-match-terms-hint" className="text-xs text-muted-foreground">
                  คั่นหลายคำด้วยจุลภาค
                </p>
              </div>
            </div>
            {formError ? (
              <p role="alert" className="text-sm text-danger">
                {formError}
              </p>
            ) : null}
            {formSuccess ? (
              <p role="status" className="text-sm text-success">
                {formSuccess}
              </p>
            ) : null}
            <Button
              type="button"
              onClick={() => void handleCreateRule()}
              disabled={createMutation.isPending}
              aria-busy={createMutation.isPending}
            >
              {createMutation.isPending ? 'กำลังบันทึก...' : 'เพิ่มกฎติดคำ'}
            </Button>
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="keyword-list-heading" className="min-w-0">
        <Card>
          <CardHeader className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 id="keyword-list-heading" className="font-medium text-ink">
                รายการกฎติดคำ
              </h2>
              <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                {isLoading
                  ? 'กำลังโหลด...'
                  : error
                    ? 'โหลดรายการไม่สำเร็จ'
                    : `${rules.length.toLocaleString('th-TH')} รายการ · เปิดใช้งาน ${activeCount.toLocaleString('th-TH')}`}
              </p>
            </div>
            <div className="flex min-w-0 flex-col items-end gap-1">
              <Button
                type="button"
                variant="outline"
                disabled={reapplyMutation.isPending}
                aria-busy={reapplyMutation.isPending}
                onClick={() => void handleReapply()}
              >
                {reapplyMutation.isPending ? 'กำลังประมวลผล...' : 'นำกฎไปใช้กับสินค้าทั้งหมด'}
              </Button>
              <p className="max-w-sm text-right text-xs text-pretty text-muted-foreground">
                หลังเพิ่มหรือแก้กฎ กดปุ่มนี้เพื่อติดคำบนสินค้าที่มีอยู่แล้ว
              </p>
            </div>
          </CardHeader>
          <CardBody className="space-y-4 p-0">
            {reapplyMessage ? (
              <p role="status" className="px-5 pt-4 text-sm text-muted-foreground">
                {reapplyMessage}
              </p>
            ) : null}
            {error ? (
              <p
                role="alert"
                className="mx-5 my-4 rounded-lg border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger"
              >
                {getErrorMessage(error, 'โหลดรายการไม่สำเร็จ')}
              </p>
            ) : null}
            {!isLoading && !error && rules.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <HiMagnifyingGlass className="size-8 text-muted-foreground" aria-hidden />
                <p className="mt-4 font-medium text-ink">ยังไม่มีกฎติดคำ</p>
              </div>
            ) : null}
            {!isLoading && !error && rules.length > 0 ? (
              <ul className="divide-y divide-border">
                {rules.map((rule) => {
                  const isEditing = editingRuleId === rule.id;
                  const isToggling =
                    togglingId === rule.id && updateMutation.isPending && !isEditing;
                  const isSavingEdit = savingEditRuleId === rule.id && updateMutation.isPending;
                  const editFieldId = `edit-keyword-${rule.id}`;
                  const editMatchFieldId = `edit-match-${rule.id}`;

                  return (
                    <li
                      key={rule.id}
                      className={cn(
                        'px-5 py-4',
                        isEditing
                          ? 'space-y-4 bg-surface/40'
                          : 'flex flex-wrap items-center justify-between gap-4',
                        !rule.isActive && !isEditing && 'bg-surface/60',
                      )}
                    >
                      {isEditing ? (
                        <>
                          <div className="grid w-full min-w-0 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor={editFieldId}>คำที่ลูกค้าพิมพ์</Label>
                              <Input
                                id={editFieldId}
                                value={editKeyword}
                                onChange={(event) => {
                                  setEditRuleError(null);
                                  setEditKeyword(event.target.value);
                                }}
                                disabled={isSavingEdit}
                                aria-invalid={editRuleError ? true : undefined}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={editMatchFieldId}>
                                คำที่อยู่ในชื่อหรือรายละเอียดสินค้า
                              </Label>
                              <Input
                                id={editMatchFieldId}
                                value={editMatchTerms}
                                onChange={(event) => {
                                  setEditRuleError(null);
                                  setEditMatchTerms(event.target.value);
                                }}
                                disabled={isSavingEdit}
                                aria-invalid={editRuleError ? true : undefined}
                              />
                            </div>
                          </div>
                          {editRuleError ? (
                            <p role="alert" className="text-sm text-danger">
                              {editRuleError}
                            </p>
                          ) : null}
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isSavingEdit}
                              onClick={cancelEditRule}
                            >
                              ยกเลิก
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isSavingEdit}
                              aria-busy={isSavingEdit}
                              onClick={() => void handleSaveEditRule(rule.id)}
                            >
                              {isSavingEdit ? 'กำลังบันทึก...' : 'บันทึก'}
                            </Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-ink">{rule.keyword}</p>
                              <Badge status={rule.isActive ? 'published' : 'draft'}>
                                {rule.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                              </Badge>
                            </div>
                            <p className="text-sm text-pretty text-muted-foreground">
                              ติดเมื่อสินค้ามี:{' '}
                              {rule.matchTerms.length > 0 ? rule.matchTerms.join(', ') : '—'}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={
                                updateMutation.isPending ||
                                deleteMutation.isPending ||
                                editingRuleId !== null
                              }
                              onClick={() => startEditRule(rule)}
                            >
                              แก้ไข
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={
                                updateMutation.isPending ||
                                deleteMutation.isPending ||
                                editingRuleId !== null
                              }
                              aria-busy={isToggling}
                              onClick={() => {
                                setTogglingId(rule.id);
                                updateMutation.mutate(
                                  { id: rule.id, input: { isActive: !rule.isActive } },
                                  { onSettled: () => setTogglingId(null) },
                                );
                              }}
                            >
                              {isToggling
                                ? 'กำลังอัปเดต...'
                                : rule.isActive
                                  ? 'ปิดใช้งาน'
                                  : 'เปิดใช้งาน'}
                            </Button>
                            <ConfirmDeleteButton
                              confirmLabel={rule.keyword}
                              title="ลบกฎติดคำ"
                              variant="destructive"
                              disabled={deleteMutation.isPending || editingRuleId !== null}
                              isDeleting={deleteMutation.isPending}
                              onConfirm={async () => {
                                await deleteMutation.mutateAsync(rule.id);
                              }}
                            />
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="product-keywords-heading" className="min-w-0">
        <Card>
          <CardHeader>
            <h2 id="product-keywords-heading" className="font-medium text-ink">
              ปรับคำของสินค้าชิ้นเดียว
            </h2>
            <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
              เลือกหรือเอาคำออกจากสินค้านี้ โดยไม่เปลี่ยนกฎทั้งร้าน —
              กฎอัตโนมัติยังใช้เมื่อสินค้าถูกแก้ไข
            </p>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="product-lookup">ค้นหาชื่อสินค้า</Label>
              <Input
                id="product-lookup"
                value={productQuery}
                onChange={(event) => setProductQuery(event.target.value)}
                placeholder="Bravecto"
              />
            </div>
            {isLookingUp ? <p className="text-sm text-muted-foreground">กำลังค้นหา...</p> : null}
            {lookupQuery && productHits.length === 0 && !isLookingUp ? (
              <p className="text-sm text-muted-foreground">ไม่พบสินค้า</p>
            ) : null}
            {productHits.length > 0 ? (
              <ul className="divide-y divide-border rounded-lg border border-border">
                {productHits.map((hit) => (
                  <li key={hit.productId}>
                    <button
                      type="button"
                      className={cn(
                        'flex w-full flex-col items-start gap-1 px-4 py-3 text-left transition-colors hover:bg-surface',
                        selectedProductId === hit.productId && 'bg-surface',
                      )}
                      onClick={() =>
                        selectProduct(hit.productId, hit.searchKeywords, hit.searchKeywordsLearned)
                      }
                    >
                      <span className="font-medium text-ink">{hit.productName}</span>
                      <span className="text-sm text-muted-foreground">
                        คำค้นปัจจุบัน:{' '}
                        {hit.searchKeywords.length > 0 ? hit.searchKeywords.join(', ') : '—'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {selectedProductId ? (
              <div className="space-y-4 rounded-lg border border-border p-4">
                <ProductListingKindField
                  value={listingKindDraft}
                  onChange={setListingKindDraft}
                  disabled={updateListingKindMutation.isPending}
                />
                {listingKindMessage ? (
                  <p
                    role="status"
                    className={cn(
                      'text-sm',
                      listingKindMessage.includes('ไม่สำเร็จ') ? 'text-danger' : 'text-success',
                    )}
                  >
                    {listingKindMessage}
                  </p>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  disabled={updateListingKindMutation.isPending}
                  aria-busy={updateListingKindMutation.isPending}
                  onClick={() => void handleSaveListingKind()}
                >
                  {updateListingKindMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกประเภทการแสดง'}
                </Button>
              </div>
            ) : null}

            {selectedProductId && productKeywordChoices.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-ink">เลือกคำค้น</p>
                <div className="flex flex-wrap gap-2">
                  {productKeywordChoices.map((keyword) => {
                    const isLearnedOnly =
                      selectedProductLearned.includes(keyword) && !activeKeywords.includes(keyword);
                    const selected = selectedKeywords.includes(keyword);
                    return (
                      <Button
                        key={keyword}
                        type="button"
                        size="sm"
                        variant={selected ? 'default' : 'outline'}
                        onClick={() => toggleProductKeyword(keyword)}
                      >
                        {keyword}
                        {isLearnedOnly ? (
                          <span className="ml-1 text-xs opacity-80">(เรียนรู้จากลูกค้า)</span>
                        ) : null}
                      </Button>
                    );
                  })}
                </div>
                {productFormError ? (
                  <p role="alert" className="text-sm text-danger">
                    {productFormError}
                  </p>
                ) : null}
                {productFormSuccess ? (
                  <p role="status" className="text-sm text-success">
                    {productFormSuccess}
                  </p>
                ) : null}
                <Button
                  type="button"
                  disabled={updateProductMutation.isPending}
                  aria-busy={updateProductMutation.isPending}
                  onClick={() => void handleSaveProductKeywords()}
                >
                  {updateProductMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกคำของสินค้า'}
                </Button>
              </div>
            ) : null}
          </CardBody>
        </Card>
      </section>
    </div>
  );
}
