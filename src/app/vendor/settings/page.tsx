'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Suspense, useEffect } from 'react';
import { VendorShippingPanel } from '@/components/vendor/shipping-settings-panel';
import { VendorPayoutAccountPanel } from '@/components/vendor/vendor-payout-account-panel';
import { VendorPayoutBalancePanel } from '@/components/vendor/vendor-payout-balance-panel';
import { VendorPayoutHistoryPanel } from '@/components/vendor/vendor-payout-history-panel';
import { VendorStoreSettingsPanel } from '@/components/vendor/vendor-store-settings-panel';
import { HelpDeepLink } from '@/components/help/help-deep-link';
import { PageHeader } from '@/components/ui/card';
import { UnderlineTabs } from '@/components/ui/tabs';
import { THAI_BANKS } from '@/lib/constants/thai-banks';
import { useCurrentUser } from '@/hooks/useAuth';
import { useIsStoreOwner } from '@/hooks/useMembershipRole';
import { useMyStore, useUpdateStore, useUpdateStorePayout } from '@/hooks/useStoreSettings';
import { settingsTabLabels } from '@/lib/i18n/th';
import {
  formatThaiBankAccountNumber,
  sanitizeBankAccountDigits,
} from '@/lib/banks/formatThaiBankAccountNumber';
import {
  payoutFormSchema,
  storeInfoFormSchema,
  type PayoutFormValues,
  type StoreInfoFormValues,
} from '@/lib/validations';
import { PageFeatureSpotlight } from '@/components/vendor/product-tour/page-feature-spotlight';
import { ActionGuideSpotlight } from '@/components/vendor/product-tour/action-guide-spotlight';
import { ACTION_GUIDE_QUERY, startActionGuide } from '@/lib/vendor/action-guide';
import { useBootstrapActionGuide } from '@/lib/vendor/use-bootstrap-action-guide';

type SettingsTab = keyof typeof settingsTabLabels;

const TAB_PANEL_IDS: Record<SettingsTab, string> = {
  store: 'settings-panel-store',
  payout: 'settings-panel-payout',
  shipping: 'settings-panel-shipping',
};

function parseSettingsTab(value: string | null): SettingsTab {
  if (value && value in settingsTabLabels) {
    return value as SettingsTab;
  }
  return 'store';
}

function SettingsPageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-8 w-32 animate-pulse rounded-md bg-surface motion-reduce:animate-none" />
        <div className="h-4 w-56 animate-pulse rounded-md bg-surface motion-reduce:animate-none" />
      </div>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-10 w-24 animate-pulse rounded-lg bg-surface motion-reduce:animate-none"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
      </div>
      <span className="sr-only">กำลังโหลด...</span>
    </div>
  );
}

function VendorSettingsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useCurrentUser();
  const { isOwner, isLoading: roleLoading } = useIsStoreOwner();
  const rawTab = searchParams.get('tab');
  const setupPayoutGuide = searchParams.get(ACTION_GUIDE_QUERY) === 'setup-payout';
  const shouldRedirectToProfile = rawTab === 'profile' || (!roleLoading && !isOwner);
  const tab = setupPayoutGuide ? 'payout' : parseSettingsTab(rawTab);
  const { data: store, isLoading: storeLoading } = useMyStore();
  const updateStore = useUpdateStore();
  const updatePayout = useUpdateStorePayout();

  useBootstrapActionGuide('setup-payout', undefined, { ensureQuery: { tab: 'payout' } });

  useEffect(() => {
    if (shouldRedirectToProfile) {
      router.replace('/vendor/profile');
    }
  }, [router, shouldRedirectToProfile]);

  function selectTab(next: SettingsTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'store') {
      params.delete('tab');
    } else {
      params.set('tab', next);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const storeForm = useForm<StoreInfoFormValues>({
    resolver: zodResolver(storeInfoFormSchema),
    defaultValues: {
      name: '',
      description: '',
      contactPhone: '',
      contactEmail: '',
      address: '',
      logoUrl: '',
      bannerUrl: '',
    },
  });

  const payoutForm = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutFormSchema),
    defaultValues: { bankCode: '', bankAccountName: '', bankAccountNumber: '' },
  });

  useEffect(() => {
    if (store) {
      storeForm.reset({
        name: store.name,
        description: store.description ?? '',
        contactPhone: store.contactPhone ?? '',
        contactEmail: store.contactEmail ?? '',
        address: store.address ?? '',
        logoUrl: store.logoUrl ?? '',
        bannerUrl: store.bannerUrl ?? '',
      });
      const resolvedBankCode =
        store.bankCode ?? THAI_BANKS.find((bank) => bank.name === store.bankName)?.code ?? '';
      payoutForm.reset({
        bankCode: resolvedBankCode,
        bankAccountName: store.bankAccountName ?? '',
        bankAccountNumber: formatThaiBankAccountNumber(store.bankAccountNumber ?? ''),
      });
    }
  }, [store, storeForm, payoutForm]);

  async function onStoreSubmit(values: StoreInfoFormValues) {
    await updateStore.mutateAsync({
      name: values.name,
      description: values.description || undefined,
      contactPhone: values.contactPhone || undefined,
      contactEmail: values.contactEmail || undefined,
      address: values.address || undefined,
      logoUrl: values.logoUrl?.trim() ? values.logoUrl.trim() : null,
      bannerUrl: values.bannerUrl?.trim() ? values.bannerUrl.trim() : null,
    });
  }

  async function onPayoutSubmit(values: PayoutFormValues) {
    const bankName = THAI_BANKS.find((bank) => bank.code === values.bankCode)?.name ?? '';
    await updatePayout.mutateAsync({
      bankCode: values.bankCode,
      bankName,
      bankAccountName: values.bankAccountName,
      bankAccountNumber: sanitizeBankAccountDigits(values.bankAccountNumber),
    });
  }

  if (roleLoading || shouldRedirectToProfile) {
    return <SettingsPageSkeleton />;
  }

  const visibleTabs = Object.keys(settingsTabLabels) as SettingsTab[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="ตั้งค่าร้านค้า"
        description="จัดการข้อมูลร้านค้า บัญชีรับเงิน และการจัดส่ง"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/vendor/errors-message"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-brand"
            >
              รหัสข้อผิดพลาด
            </Link>
            <HelpDeepLink role="vendor" slug="settings" />
          </div>
        }
        tabs={
          <UnderlineTabs
            ariaLabel="หมวดตั้งค่า"
            activeId={tab}
            onChange={selectTab}
            tabs={visibleTabs.map((key) => ({
              id: key,
              label: settingsTabLabels[key],
              domId: `settings-tab-${key}`,
              controls: TAB_PANEL_IDS[key],
            }))}
          />
        }
      />

      {tab === 'store' ? (
        <div id={TAB_PANEL_IDS.store} role="tabpanel" aria-labelledby="settings-tab-store">
          <VendorStoreSettingsPanel
            form={storeForm}
            loading={storeLoading}
            saving={updateStore.isPending}
            onSubmit={onStoreSubmit}
          />
        </div>
      ) : null}

      {tab === 'payout' ? (
        <div
          id={TAB_PANEL_IDS.payout}
          role="tabpanel"
          aria-labelledby="settings-tab-payout"
          className="space-y-6"
          data-tour-id="payout-setup-panel"
        >
          <ActionGuideSpotlight guideId="setup-payout" />
          <PageFeatureSpotlight
            featureId="payout-setup"
            eligible={!storeLoading && isOwner}
            onCompleted={() => {
              startActionGuide('setup-payout', { userId: user?.id });
            }}
          />
          <VendorPayoutAccountPanel
            form={payoutForm}
            store={store}
            loading={storeLoading}
            saving={updatePayout.isPending}
            onSubmit={onPayoutSubmit}
          />
          <VendorPayoutBalancePanel />
          <VendorPayoutHistoryPanel />
        </div>
      ) : null}

      {tab === 'shipping' ? (
        <div id={TAB_PANEL_IDS.shipping} role="tabpanel" aria-labelledby="settings-tab-shipping">
          <VendorShippingPanel />
        </div>
      ) : null}
    </div>
  );
}

export default function VendorSettingsPage() {
  return (
    <Suspense fallback={<SettingsPageSkeleton />}>
      <VendorSettingsPageContent />
    </Suspense>
  );
}
