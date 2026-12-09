'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';
import { getApiBaseUrl } from '@/lib/config';
import {
  VENDOR_MCP_DOMAIN_LABELS_TH,
  cursorMcpSnippet,
  type VendorMcpCatalogResponse,
  vendorMcpUrl,
} from '@/lib/vendor/vendor-mcp';
import { cn } from '@/lib/utils';

const EXCLUDED_TOOL_NAMES = new Set([
  'vendor_request_payout',
  'vendor_cancel_payout_request',
  'vendor_request_manual_payout',
  'vendor_get_payout_summary',
  'store_list_members',
  'store_list_api_keys',
  'store_create_api_key',
  'store_revoke_api_key',
]);

async function fetchVendorMcpCatalog(): Promise<VendorMcpCatalogResponse> {
  const response = await fetch('/api/vendor/mcp-catalog');
  if (!response.ok) {
    throw new Error('โหลดรายการเครื่องมือ MCP ไม่สำเร็จ');
  }
  return response.json() as Promise<VendorMcpCatalogResponse>;
}

export function VendorMcpPanel() {
  const storeId = useVendorStoreId();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const {
    data: catalog,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['vendor-mcp-catalog'],
    queryFn: fetchVendorMcpCatalog,
    staleTime: 5 * 60 * 1000,
  });

  const mcpUrl = storeId ? vendorMcpUrl(getApiBaseUrl(), storeId) : undefined;
  const snippet = mcpUrl ? cursorMcpSnippet(mcpUrl) : '';

  async function copyText(value: string, setCopied: (v: boolean) => void) {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="font-display font-medium text-ink">การเชื่อมต่อ MCP</h2>
        </CardHeader>
        <CardBody className="space-y-3 text-sm text-muted-foreground">
          <p>
            MCP เดียวสำหรับร้านนี้ — คำสั่งซื้อ ลูกค้า โปรโมชัน สินค้า แคมเปญ รีวิว
            และการตั้งค่าร้าน ใช้ API Key จากแท็บ API Keys
          </p>
          <p>ไม่รองรับการจัดการการจ่ายเงิน ทีมงาน หรือสร้าง/ยกเลิก API Key ผ่าน MCP</p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display font-medium text-ink">URL</h2>
        </CardHeader>
        <CardBody className="space-y-3">
          {!storeId ? (
            <p className="text-sm text-muted">กำลังโหลด Store ID...</p>
          ) : (
            <>
              <p className="rounded-lg border border-border bg-surface px-4 py-3 font-mono text-sm break-all">
                {mcpUrl}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!mcpUrl}
                onClick={() => mcpUrl && void copyText(mcpUrl, setCopiedUrl)}
              >
                {copiedUrl ? 'คัดลอกแล้ว' : 'คัดลอก URL'}
              </Button>
            </>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display font-medium text-ink">ตัวอย่าง Cursor / MCP</h2>
        </CardHeader>
        <CardBody className="space-y-3">
          <p className="text-sm text-muted">
            แทน <span className="font-mono text-ink">&lt;STORE_API_KEY&gt;</span>{' '}
            ด้วยคีย์จริงจากแท็บ API Keys
          </p>
          <pre
            className={cn(
              'overflow-x-auto rounded-lg border border-border bg-surface p-4 text-xs leading-relaxed',
            )}
          >
            {snippet || '—'}
          </pre>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!snippet}
            onClick={() => snippet && void copyText(snippet, setCopiedSnippet)}
          >
            {copiedSnippet ? 'คัดลอกแล้ว' : 'คัดลอก JSON'}
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display font-medium text-ink">เครื่องมือที่ใช้ได้</h2>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <p className="text-sm text-muted">กำลังโหลด...</p>
          ) : isError || !catalog ? (
            <p className="text-sm text-danger" role="alert">
              โหลดรายการเครื่องมือไม่สำเร็จ
            </p>
          ) : (
            <div className="space-y-8">
              {catalog.domains.map((domainEntry) => (
                <section key={domainEntry.domain}>
                  <h3 className="font-display text-base font-medium text-ink">
                    {VENDOR_MCP_DOMAIN_LABELS_TH[domainEntry.domain]}
                  </h3>
                  <ul className="mt-3 space-y-3">
                    {domainEntry.tools
                      .filter((tool) => !EXCLUDED_TOOL_NAMES.has(tool.name))
                      .map((tool) => (
                        <li
                          key={tool.name}
                          className="border-b border-border/60 pb-3 last:border-0"
                        >
                          <p className="font-mono text-sm font-medium text-ink">{tool.name}</p>
                          <p className="mt-1 text-sm text-muted">{tool.description}</p>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
