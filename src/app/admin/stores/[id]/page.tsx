'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AdminStoreBankVerificationPanel } from '@/components/admin/admin-store-bank-verification-panel';
import { AdminStoreCustomerSummaryCard } from '@/components/admin/admin-store-customer-summary-card';
import { AdminStoreMembersPanel } from '@/components/admin/admin-store-members-panel';
import { AdminStorePayoutPanel } from '@/components/admin/admin-store-payout-panel';
import {
  BackToStoresLink,
  StoreDetailRow,
  StoreDetailSkeleton,
  StoreIdentityCard,
  StoreStatusBadge,
} from '@/components/admin/admin-store-detail-primitives';
import {
  AdminStoreStatusActions,
  AdminStoreStatusPanel,
} from '@/components/admin/admin-store-status-panel';
import {
  AdminStoreCommissionField,
  numberRegisterOptions,
} from '@/components/admin/admin-store-commission-field';
import { VendorCombobox } from '@/components/admin/vendor-combobox';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UnderlineTabs } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useAdminStore, useUpdateStoreAsAdmin } from '@/hooks/useAdminStores';
import { useAdminVendor } from '@/hooks/useAdminVendors';
import { buildUpdateStoreAsAdminInput } from '@/lib/api/admin-stores';
import { getErrorMessage } from '@/lib/api/errors';
import { labelStoreStatus } from '@/lib/i18n/th';
import {
  DEFAULT_COMMISSION_RATE_PERCENT,
  isCustomCommissionRate,
} from '@/lib/payouts/commission-display';
import { formatDateTime } from '@/lib/utils';
import { adminStoreEditFormSchema, type AdminStoreEditFormValues } from '@/lib/validations';
import type { StoreStatus } from '@/types';

type StoreDetailTab = 'overview' | 'info' | 'payout' | 'status' | 'team';

function parseTab(value: string | null): StoreDetailTab {
  if (value === 'info' || value === 'payout' || value === 'status' || value === 'team') {
    return value;
  }
  return 'overview';
}

function AdminStoreEditPageContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));

  const { data: store, isLoading, error } = useAdminStore(params.id);
  const updateMutation = useUpdateStoreAsAdmin();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const form = useForm<AdminStoreEditFormValues>({
    resolver: zodResolver(adminStoreEditFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      status: 'approved',
      contactPhone: '',
      contactEmail: '',
      address: '',
      ownerId: '',
      commissionRate: DEFAULT_COMMISSION_RATE_PERCENT,
    },
  });

  const { dirtyFields, errors } = form.formState;
  const ownerId = form.watch('ownerId') ?? '';
  const currentStatus = (form.watch('status') ?? store?.status ?? 'approved') as StoreStatus;
  const { data: ownerVendor } = useAdminVendor(ownerId);

  useEffect(() => {
    if (!store) return;
    form.reset(
      {
        name: store.name,
        slug: store.slug,
        description: store.description ?? '',
        status: store.status as AdminStoreEditFormValues['status'],
        contactPhone: store.contactPhone ?? '',
        contactEmail: store.contactEmail ?? '',
        address: store.address ?? '',
        ownerId: store.ownerId ?? '',
        commissionRate: store.commissionRate ?? DEFAULT_COMMISSION_RATE_PERCENT,
      },
      { keepDirtyValues: true },
    );
  }, [store, form]);

  function selectTab(next: StoreDetailTab) {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (next === 'overview') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', next);
    }
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  async function onSubmit(values: AdminStoreEditFormValues) {
    try {
      await updateMutation.mutateAsync({
        id: params.id,
        input: buildUpdateStoreAsAdminInput(values, {
          commissionRateDirty: !!dirtyFields.commissionRate,
        }),
      });
      router.push('/admin/stores');
    } catch {
      // surfaced via mutation state
    }
  }

  async function handleStatusChange(newStatus: StoreStatus) {
    setStatusMessage(null);
    try {
      await updateMutation.mutateAsync({
        id: params.id,
        input: { status: newStatus },
      });
      form.setValue('status', newStatus);
      setStatusMessage(`เปลี่ยนสถานะเป็น "${labelStoreStatus(newStatus)}" แล้ว`);
    } catch (err) {
      setStatusMessage(getErrorMessage(err, 'เปลี่ยนสถานะไม่สำเร็จ'));
    }
  }

  if (isLoading) return <StoreDetailSkeleton />;

  if (error || !store) {
    return (
      <div className="space-y-4">
        <BackToStoresLink />
        <p className="text-sm text-danger" role="alert">
          {getErrorMessage(error, 'ไม่พบร้านค้า')}
        </p>
      </div>
    );
  }

  const mutationPending = updateMutation.isPending;
  const ownerDisplay =
    store.ownerFullName && store.ownerEmail
      ? `${store.ownerFullName} · ${store.ownerEmail}`
      : (store.ownerFullName ?? store.ownerEmail);

  return (
    <div className="space-y-6">
      <BackToStoresLink />

      <StoreIdentityCard
        name={store.name}
        slug={store.slug}
        status={currentStatus}
        logoUrl={store.logoUrl}
        ownerFullName={store.ownerFullName}
        ownerEmail={store.ownerEmail}
      />

      <UnderlineTabs<StoreDetailTab>
        ariaLabel="หมวดข้อมูลร้านค้า"
        activeId={activeTab}
        onChange={selectTab}
        tabs={[
          { id: 'overview', label: 'ภาพรวม' },
          { id: 'info', label: 'ข้อมูลร้านและคอมมิชชัน' },
          { id: 'payout', label: 'บัญชีธนาคารและการจ่ายเงิน' },
          { id: 'status', label: 'สถานะและการระงับ' },
          { id: 'team', label: 'สมาชิกทีม' },
        ]}
      />

      {activeTab === 'overview' ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
          <div className="min-w-0 space-y-6">
            <AdminStoreCustomerSummaryCard storeId={params.id} storeCreatedAt={store.createdAt} />
            <AdminStoreStatusPanel
              status={currentStatus}
              isPending={mutationPending}
              onStatusChange={handleStatusChange}
              statusMessage={statusMessage}
            />
          </div>

          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-semibold text-ink">ข้อมูลระบบ</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">ข้อมูลหลักที่บันทึกในแพลตฟอร์ม</p>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <StoreDetailRow label="สร้างเมื่อ">
                {store.createdAt ? formatDateTime(store.createdAt) : '—'}
              </StoreDetailRow>
              <StoreDetailRow label="Slug">
                <span className="font-mono text-xs">{store.slug}</span>
              </StoreDetailRow>
              <StoreDetailRow label="เจ้าของ">
                {store.ownerId ? (
                  <Link
                    href={`/admin/vendors/${store.ownerId}`}
                    className="text-brand transition-colors hover:text-brand-hover"
                  >
                    {ownerDisplay ?? store.ownerId}
                  </Link>
                ) : (
                  '—'
                )}
              </StoreDetailRow>
              <StoreDetailRow label="สถานะ">
                <StoreStatusBadge status={currentStatus} />
              </StoreDetailRow>
            </CardBody>
          </Card>
        </div>
      ) : null}

      {activeTab === 'info' ? (
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-balance text-ink">
              ข้อมูลร้านค้าและอัตราคอมมิชชัน
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              แก้ไขชื่อ รายละเอียด ข้อมูลติดต่อ เจ้าของร้าน และอัตราค่าคอมมิชชัน
            </p>
          </CardHeader>
          <CardBody>
            <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-4" noValidate>
              <div>
                <Label htmlFor="name" required>
                  ชื่อร้านค้า
                </Label>
                <Input
                  id="name"
                  placeholder="ชื่อร้านค้า"
                  autoComplete="off"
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

              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  autoComplete="off"
                  {...form.register('slug')}
                  className="mt-1.5 font-mono text-sm"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  slug ที่ระบบสร้างอัตโนมัติจะแสดงหลังบันทึก (ชื่อไทยล้วนได้ slug สั้นแบบสุ่ม)
                </p>
              </div>

              <div>
                <Label htmlFor="description">รายละเอียด</Label>
                <Textarea
                  id="description"
                  autoComplete="off"
                  {...form.register('description')}
                  className="mt-1.5"
                  rows={3}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contactPhone">เบอร์โทร</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    placeholder="0812345678"
                    autoComplete="tel"
                    aria-invalid={!!form.formState.errors.contactPhone}
                    aria-describedby={
                      form.formState.errors.contactPhone ? 'contactPhone-error' : undefined
                    }
                    {...form.register('contactPhone')}
                    className="mt-1.5"
                  />
                  {form.formState.errors.contactPhone ? (
                    <p id="contactPhone-error" className="mt-1 text-xs text-danger" role="alert">
                      {form.formState.errors.contactPhone.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="contactEmail">อีเมลติดต่อ</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="email@example.com"
                    autoComplete="email"
                    aria-invalid={!!form.formState.errors.contactEmail}
                    aria-describedby={
                      form.formState.errors.contactEmail ? 'contactEmail-error' : undefined
                    }
                    {...form.register('contactEmail')}
                    className="mt-1.5"
                  />
                  {form.formState.errors.contactEmail ? (
                    <p id="contactEmail-error" className="mt-1 text-xs text-danger" role="alert">
                      {form.formState.errors.contactEmail.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <Label htmlFor="address">ที่อยู่</Label>
                <Textarea
                  id="address"
                  autoComplete="off"
                  {...form.register('address')}
                  className="mt-1.5"
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="ownerId" required>
                  เจ้าของร้านค้า
                </Label>
                <Controller
                  name="ownerId"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <VendorCombobox
                      value={field.value ?? ''}
                      onChange={(id) => field.onChange(id)}
                      initialLabel={
                        ownerId && ownerVendor?.id === ownerId
                          ? `${ownerVendor.fullName} — ${ownerVendor.email}`
                          : undefined
                      }
                      fieldError={fieldState.error?.message}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={fieldState.error ? 'ownerId-error' : undefined}
                    />
                  )}
                />
              </div>

              <AdminStoreCommissionField
                registration={form.register('commissionRate', numberRegisterOptions)}
                error={errors.commissionRate?.message}
                hintMode={isCustomCommissionRate(store.commissionRate) ? 'custom' : 'default'}
              />

              {updateMutation.isError ? (
                <p className="text-sm text-danger" role="alert">
                  {getErrorMessage(updateMutation.error, 'บันทึกไม่สำเร็จ')}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={mutationPending}
                  aria-busy={updateMutation.isPending}
                >
                  {updateMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกข้อมูลร้าน'}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/admin/stores">ยกเลิก</Link>
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}

      {activeTab === 'payout' ? (
        <div className="space-y-6">
          <AdminStoreBankVerificationPanel store={store} />
          <AdminStorePayoutPanel storeId={params.id} />
        </div>
      ) : null}

      {activeTab === 'team' ? (
        <AdminStoreMembersPanel storeId={store.id} ownerId={store.ownerId} />
      ) : null}

      {activeTab === 'status' ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <h2 className="font-display text-lg font-semibold text-balance text-ink">
              การดำเนินการสถานะ
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              เปลี่ยนสถานะร้านค้าหรือระงับการขาย — มีผลทันทีโดยไม่ต้องกดบันทึกข้อมูลร้าน
            </p>
          </CardHeader>
          <CardBody className="space-y-4">
            <AdminStoreStatusActions
              status={currentStatus}
              isPending={mutationPending}
              onStatusChange={handleStatusChange}
            />

            <div>
              <Label htmlFor="status-manual">เปลี่ยนสถานะด้วยตนเอง</Label>
              <Select
                value={currentStatus}
                onValueChange={(v) => void handleStatusChange(v as StoreStatus)}
              >
                <SelectTrigger id="status-manual" className="mt-1.5">
                  <SelectValue placeholder="เลือกสถานะ" />
                </SelectTrigger>
                <SelectContent>
                  {(['pending', 'approved', 'rejected', 'suspended'] as const).map((value) => (
                    <SelectItem key={value} value={value}>
                      {labelStoreStatus(value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {statusMessage ? (
              <p className="text-sm text-muted-foreground" role="status">
                {statusMessage}
              </p>
            ) : null}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

export default function AdminStoreEditPage() {
  return (
    <Suspense fallback={<StoreDetailSkeleton />}>
      <AdminStoreEditPageContent />
    </Suspense>
  );
}
