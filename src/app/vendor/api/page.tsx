'use client';

import { Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { VendorApiKeysPanel } from '@/components/vendor/vendor-api-keys-panel';
import { VendorMcpPanel } from '@/components/vendor/vendor-mcp-panel';
import { Button } from '@/components/ui/button';
import { Card, CardBody, PageHeader } from '@/components/ui/card';
import { useCanManageStoreApi } from '@/hooks/useMembershipRole';
import {
  VENDOR_API_TAB_LABELS,
  parseVendorApiTab,
  type VendorApiTab,
} from '@/lib/vendor/vendor-mcp';
import { cn } from '@/lib/utils';

const ALL_TABS: VendorApiTab[] = ['keys', 'mcp'];

function panelId(tab: VendorApiTab): string {
  return `vendor-api-panel-${tab}`;
}

function VendorApiPageContent() {
  const { canManageApi, isLoading: roleLoading } = useCanManageStoreApi();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parseVendorApiTab(searchParams.get('tab'));

  function selectTab(next: VendorApiTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'keys') {
      params.delete('tab');
    } else {
      params.set('tab', next);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  if (roleLoading) {
    return <p className="text-muted">กำลังโหลด...</p>;
  }

  if (!canManageApi) {
    return (
      <div>
        <PageHeader title="API Keys" description="จัดการ API Key สำหรับเชื่อมต่อระบบภายนอก" />
        <Card>
          <CardBody>
            <p className="text-sm text-muted">
              เฉพาะเจ้าของร้าน ผู้จัดการ หรือนักพัฒนาที่จัดการ API Key ได้
            </p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="API"
        description="จัดการ API Key และเชื่อมต่อ MCP สำหรับร้าน (เครื่องมือครบในที่เดียว)"
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="หมวด API และ MCP">
        {ALL_TABS.map((key) => {
          const isActive = tab === key;
          return (
            <Button
              key={key}
              type="button"
              role="tab"
              id={`vendor-api-tab-${key}`}
              aria-selected={isActive}
              aria-controls={panelId(key)}
              variant={isActive ? 'default' : 'outline'}
              onClick={() => selectTab(key)}
              className={cn(isActive && 'shadow-sm')}
            >
              {VENDOR_API_TAB_LABELS[key]}
            </Button>
          );
        })}
      </div>

      <div id={panelId(tab)} role="tabpanel" aria-labelledby={`vendor-api-tab-${tab}`}>
        {tab === 'keys' ? <VendorApiKeysPanel /> : <VendorMcpPanel />}
      </div>
    </div>
  );
}

export default function VendorApiPage() {
  return (
    <Suspense fallback={<p className="text-muted">กำลังโหลด...</p>}>
      <VendorApiPageContent />
    </Suspense>
  );
}
