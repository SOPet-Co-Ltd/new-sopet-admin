import type { MarketingEmailCampaignStatsQuery } from '@/lib/graphql/generated/graphql';

type Stats = MarketingEmailCampaignStatsQuery['marketingEmailCampaignStats'];

const STAT_ITEMS: Array<{ key: keyof Stats; label: string }> = [
  { key: 'sent', label: 'ส่งแล้ว' },
  { key: 'delivered', label: 'ส่งถึง' },
  { key: 'opened', label: 'เปิด' },
  { key: 'clicked', label: 'คลิก' },
  { key: 'bounced', label: 'ตีกลับ' },
  { key: 'failed', label: 'ล้มเหลว' },
  { key: 'skipped', label: 'ข้าม' },
  { key: 'unsubscribed', label: 'ยกเลิกรับข่าวสาร' },
];

export function MarketingCampaignStatsGrid({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STAT_ITEMS.map(({ key, label }) => (
        <div
          key={key}
          className="rounded-xl border border-border bg-card px-4 py-3 shadow-[var(--shadow-card)]"
        >
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-lg font-semibold text-ink tabular-nums">{stats[key]}</p>
        </div>
      ))}
    </div>
  );
}
