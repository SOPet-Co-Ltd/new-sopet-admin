'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { HiArrowLeft, HiXMark } from 'react-icons/hi2';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminCustomers } from '@/hooks/useAdminCustomers';
import { usePreviewMarketingAudience } from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
import type { MarketingSegmentFilterInput } from '@/lib/graphql/generated/graphql';
import { cn } from '@/lib/utils';

export type MarketingSegmentSaveValues = {
  name: string;
  filter: MarketingSegmentFilterInput;
};

type SelectedCustomer = {
  id: string;
  fullName?: string | null;
  email?: string | null;
};

type MarketingSegmentFormProps = {
  segmentId?: string;
  title: string;
  initial: MarketingSegmentSaveValues;
  saving: boolean;
  deleting?: boolean;
  onSave: (values: MarketingSegmentSaveValues) => Promise<string | void>;
  onDelete?: () => Promise<void>;
  onSaved?: (segmentId: string) => void;
};

export function MarketingSegmentForm({
  segmentId,
  title,
  initial,
  saving,
  deleting = false,
  onSave,
  onDelete,
  onSaved,
}: MarketingSegmentFormProps) {
  const [name, setName] = useState(initial.name);
  const [registeredWithinDays, setRegisteredWithinDays] = useState(
    initial.filter.registeredWithinDays != null ? String(initial.filter.registeredWithinDays) : '',
  );
  const [hasPaidOrder, setHasPaidOrder] = useState(Boolean(initial.filter.hasPaidOrder));
  const [neverOrdered, setNeverOrdered] = useState(Boolean(initial.filter.neverOrdered));
  const [selectedCustomers, setSelectedCustomers] = useState<SelectedCustomer[]>(() =>
    (initial.filter.customerIds ?? []).map((id) => ({ id, fullName: null, email: null })),
  );
  const [customerSearch, setCustomerSearch] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);

  const customerIds = useMemo(() => selectedCustomers.map((c) => c.id), [selectedCustomers]);

  const filter = useMemo((): MarketingSegmentFilterInput => {
    const days = registeredWithinDays.trim()
      ? Number.parseInt(registeredWithinDays, 10)
      : undefined;
    return {
      registeredWithinDays: days && days > 0 ? days : undefined,
      hasPaidOrder: hasPaidOrder || undefined,
      neverOrdered: neverOrdered || undefined,
      customerIds: customerIds.length ? customerIds : undefined,
    };
  }, [registeredWithinDays, hasPaidOrder, neverOrdered, customerIds]);

  const previewInput = useMemo(() => ({ filter }), [filter]);

  const { data: preview, isLoading: previewLoading } = usePreviewMarketingAudience(previewInput, 1);

  const customersSearchParams = useMemo(
    () => ({
      page: 1,
      limit: 8,
      search: customerSearch.trim() || undefined,
    }),
    [customerSearch],
  );

  const { data: customerSearchResults } = useAdminCustomers(customersSearchParams, {
    enabled: customerSearch.trim().length >= 2,
  });

  async function handleSave() {
    setSaveError(null);
    if (!name.trim()) {
      setSaveError('ใส่ชื่อกลุ่มลูกค้า');
      return;
    }
    try {
      const id = await onSave({ name: name.trim(), filter });
      if (typeof id === 'string' && onSaved) {
        onSaved(id);
      }
    } catch (error) {
      setSaveError(getErrorMessage(error, 'บันทึกไม่สำเร็จ'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/marketing/emails/segments" aria-label="กลับไปรายการกลุ่มลูกค้า">
              <HiArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {onDelete ? (
            <ConfirmDeleteButton
              confirmLabel={name.trim() || 'กลุ่มนี้'}
              title="ลบกลุ่มลูกค้า"
              description="กลุ่มที่ถูกใช้ในแคมเปญจะลบไม่ได้"
              isDeleting={deleting}
              onConfirm={onDelete}
            />
          ) : null}
          <Button
            type="button"
            disabled={saving}
            aria-busy={saving}
            onClick={() => void handleSave()}
          >
            บันทึก
          </Button>
        </div>
      </div>

      {saveError ? (
        <p className="text-sm text-danger" role="alert">
          {saveError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <div>
            <Label htmlFor="segment-name">ชื่อกลุ่ม</Label>
            <Input
              id="segment-name"
              className="mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ลูกค้า VIP"
            />
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-ink">
              เงื่อนไขเพิ่มเติม (ไม่บังคับ)
            </legend>
            <div>
              <Label htmlFor="segment-days">สมัครภายใน (วัน)</Label>
              <Input
                id="segment-days"
                type="number"
                min={1}
                className="mt-1.5 max-w-xs"
                value={registeredWithinDays}
                onChange={(e) => setRegisteredWithinDays(e.target.value)}
                placeholder="เช่น 30"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={hasPaidOrder}
                onChange={(e) => {
                  setHasPaidOrder(e.target.checked);
                  if (e.target.checked) {
                    setNeverOrdered(false);
                  }
                }}
              />
              เคยชำระเงินสำเร็จ
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={neverOrdered}
                onChange={(e) => {
                  setNeverOrdered(e.target.checked);
                  if (e.target.checked) {
                    setHasPaidOrder(false);
                  }
                }}
              />
              ยังไม่เคยสั่งซื้อ
            </label>
          </fieldset>

          <div className="space-y-3">
            <div>
              <Label htmlFor="segment-customer-search">เลือกลูกค้าเฉพาะ</Label>
              <Input
                id="segment-customer-search"
                className="mt-1.5"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="ชื่อหรืออีเมล (อย่างน้อย 2 ตัวอักษร)"
              />
            </div>
            {customerSearch.trim().length >= 2 && customerSearchResults?.items.length ? (
              <ul className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border bg-surface/50 p-2 text-sm">
                {customerSearchResults.items.map((customer) => {
                  const selected = customerIds.includes(customer.id);
                  return (
                    <li key={customer.id}>
                      <button
                        type="button"
                        className={cn(
                          'w-full rounded-md px-2 py-1.5 text-left hover:bg-brand-tint',
                          selected && 'bg-brand-tint/60',
                        )}
                        onClick={() => {
                          if (selected) {
                            return;
                          }
                          setSelectedCustomers((current) => [
                            ...current,
                            {
                              id: customer.id,
                              fullName: customer.fullName,
                              email: customer.email,
                            },
                          ]);
                        }}
                      >
                        <span className="font-medium">{customer.fullName?.trim() || 'ลูกค้า'}</span>
                        {customer.email ? (
                          <span className="text-muted-foreground"> · {customer.email}</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {selectedCustomers.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {selectedCustomers.map((customer) => (
                  <li key={customer.id}>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
                      {customer.fullName?.trim() || customer.email || customer.id.slice(0, 8)}
                      <button
                        type="button"
                        className="rounded p-0.5 text-muted-foreground hover:text-danger"
                        aria-label="ลบลูกค้า"
                        onClick={() =>
                          setSelectedCustomers((current) =>
                            current.filter((item) => item.id !== customer.id),
                          )
                        }
                      >
                        <HiXMark className="size-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                ไม่เลือกรายชื่อ = ใช้เฉพาะเงื่อนไขด้านบน (หรือผู้สมัครทั้งหมดถ้าไม่ตั้งเงื่อนไข)
              </p>
            )}
          </div>
        </div>

        <aside className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <h2 className="text-sm font-semibold text-ink">ผู้รับที่มีสิทธิ์</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            ลูกค้าและผู้เยี่ยมชมที่มีอีเมลรับข่าวสารอัตโนมัติ จนกว่าจะยกเลิก
          </p>
          <p className="mt-3 text-lg font-semibold tabular-nums">
            {previewLoading ? 'กำลังคำนวณ…' : `${preview?.total ?? 0} คน`}
          </p>
          {preview?.items?.length ? (
            <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-muted-foreground">
              {preview.items.map((row) => (
                <li key={row.id}>
                  {row.fullName?.trim() || 'ลูกค้า'}
                  {row.email ? ` · ${row.email}` : null}
                </li>
              ))}
            </ul>
          ) : null}
          {segmentId ? (
            <p className="mt-3 text-xs text-muted-foreground">รหัส: {segmentId.slice(0, 8)}…</p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
