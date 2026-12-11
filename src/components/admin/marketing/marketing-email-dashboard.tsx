'use client';

import Link from 'next/link';
import {
  PlatformStatCard,
  PlatformStatGridSkeleton,
} from '@/components/analytics/platform-stat-card';
import { Button } from '@/components/ui/button';
import { useMarketingEmailOverview } from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
const STATUS_LABEL: Record<string, string> = {
  sent: 'ส่งแล้ว',
  sending: 'กำลังส่ง',
  failed: 'ล้มเหลว',
};

function openRate(stats: { sent: number; opened: number }) {
  if (stats.sent <= 0) {
    return '—';
  }
  return `${Math.round((stats.opened / stats.sent) * 100)}%`;
}

export function MarketingEmailDashboard() {
  const { data, isLoading, error, refetch } = useMarketingEmailOverview();

  if (error) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger">
        <span role="alert">{getErrorMessage(error, 'โหลดภาพรวมไม่สำเร็จ')}</span>
        <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
          ลองอีกครั้ง
        </Button>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <PlatformStatGridSkeleton count={4} />
        <PlatformStatGridSkeleton count={4} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">ทรัพยากร</h2>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PlatformStatCard
            label="แคมเปญทั้งหมด"
            value={data.campaignTotal}
            href="/admin/marketing/emails/campaigns"
          />
          <PlatformStatCard
            label="แบบร่าง"
            value={data.campaignDraftCount}
            href="/admin/marketing/emails/campaigns"
          />
          <PlatformStatCard
            label="กลุ่มลูกค้า"
            value={data.segmentCount}
            href="/admin/marketing/emails/segments"
          />
          <PlatformStatCard
            label="เทมเพลต"
            value={data.templateCount}
            href="/admin/marketing/emails/templates"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">ผลการส่ง (รวมทุกแคมเปญ)</h2>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PlatformStatCard label="ส่งแล้ว" value={data.deliveryTotals.sent} />
          <PlatformStatCard label="เปิดอ่าน" value={data.deliveryTotals.opened} />
          <PlatformStatCard label="คลิก" value={data.deliveryTotals.clicked} />
          <PlatformStatCard
            label="อัตราเปิด (โดยประมาณ)"
            value={openRate(data.deliveryTotals)}
            hint={`ล้มเหลว ${data.deliveryTotals.failed} · ตีกลับ ${data.deliveryTotals.bounced}`}
          />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">แคมเปญล่าสุดที่ส่ง</h2>
            <p className="text-xs text-muted-foreground">
              ส่งแล้ว {data.campaignSentCount} · กำลังส่ง {data.campaignSendingCount} · ล้มเหลว{' '}
              {data.campaignFailedCount}
            </p>
          </div>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/admin/marketing/emails/campaigns">ดูทั้งหมด</Link>
          </Button>
        </header>
        {data.recentCampaigns.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            ยังไม่มีแคมเปญที่ส่ง —{' '}
            <Link href="/admin/marketing/emails/new" className="text-brand hover:underline">
              สร้างแคมเปญ
            </Link>
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {data.recentCampaigns.map((campaign) => (
              <li
                key={campaign.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <Link
                    href={`/admin/marketing/emails/${campaign.id}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {campaign.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {STATUS_LABEL[campaign.status] ?? campaign.status}
                    {campaign.stats.sent > 0
                      ? ` · ส่ง ${campaign.stats.sent} · เปิด ${campaign.stats.opened} · คลิก ${campaign.stats.clicked}`
                      : null}
                  </p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/admin/marketing/emails/${campaign.id}`}>วิเคราะห์</Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
