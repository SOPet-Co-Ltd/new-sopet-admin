'use client';

import { Button } from '@/components/ui/button';
import { useMarketingCampaignDeliveries } from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
import type { MarketingDeliveryStatus } from '@/lib/graphql/generated/graphql';

const STATUS_LABEL: Record<string, string> = {
  pending: 'รอส่ง',
  sent: 'ส่งแล้ว',
  delivered: 'ส่งถึง',
  opened: 'เปิด',
  clicked: 'คลิก',
  bounced: 'ตีกลับ',
  failed: 'ล้มเหลว',
  skipped: 'ข้าม',
};

function formatDate(value: string | null | undefined) {
  if (!value) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function MarketingCampaignDeliveriesTable({
  campaignId,
  enabled,
  page,
  onPageChange,
}: {
  campaignId: string;
  enabled: boolean;
  page: number;
  onPageChange: (page: number) => void;
}) {
  const { data, isLoading, error } = useMarketingCampaignDeliveries(campaignId, page, enabled);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  if (!enabled) {
    return null;
  }

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
      <header>
        <h2 className="text-sm font-semibold text-ink">รายการส่ง (วิเคราะห์)</h2>
        <p className="text-xs text-muted-foreground">สถานะรายอีเมลจากการส่งแคมเปญนี้</p>
      </header>

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {getErrorMessage(error, 'โหลดรายการส่งไม่สำเร็จ')}
        </p>
      ) : null}

      {isLoading ? <p className="text-sm text-muted-foreground">กำลังโหลด…</p> : null}

      {!isLoading && items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-2 pr-3 font-medium">อีเมล</th>
                <th className="py-2 pr-3 font-medium">สถานะ</th>
                <th className="py-2 pr-3 font-medium">ส่ง</th>
                <th className="py-2 pr-3 font-medium">เปิด</th>
                <th className="py-2 font-medium">คลิก</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className="border-b border-border/60 last:border-0">
                  <td className="py-2 pr-3 font-mono text-xs">{row.email}</td>
                  <td className="py-2 pr-3">
                    {STATUS_LABEL[row.status as MarketingDeliveryStatus] ?? row.status}
                    {row.failReason ? (
                      <span className="block text-xs text-danger">{row.failReason}</span>
                    ) : null}
                    {row.skipReason ? (
                      <span className="block text-xs text-muted-foreground">{row.skipReason}</span>
                    ) : null}
                  </td>
                  <td className="py-2 pr-3 text-xs text-muted-foreground">
                    {formatDate(row.sentAt)}
                  </td>
                  <td className="py-2 pr-3 text-xs text-muted-foreground">
                    {formatDate(row.openedAt)}
                  </td>
                  <td className="py-2 text-xs text-muted-foreground">
                    {formatDate(row.clickedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {!isLoading && items.length === 0 && !error ? (
        <p className="text-sm text-muted-foreground">ยังไม่มีบันทึกการส่ง</p>
      ) : null}

      {total > 20 ? (
        <div className="flex gap-2 pt-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            ก่อนหน้า
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={page * 20 >= total}
            onClick={() => onPageChange(page + 1)}
          >
            ถัดไป
          </Button>
        </div>
      ) : null}
    </section>
  );
}
