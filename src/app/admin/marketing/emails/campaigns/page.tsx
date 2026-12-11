'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import {
  useDeleteMarketingCampaign,
  useMarketingCampaigns,
  useSendMarketingCampaign,
} from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
import { MarketingCampaignStatus } from '@/lib/graphql/generated/graphql';

const STATUS_LABEL: Record<string, string> = {
  draft: 'แบบร่าง',
  scheduled: 'กำหนดส่ง',
  sending: 'กำลังส่ง',
  sent: 'ส่งแล้ว',
  cancelled: 'ยกเลิก',
  failed: 'ล้มเหลว',
};

export default function AdminMarketingCampaignsPage() {
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, isLoading, error } = useMarketingCampaigns(page);
  const sendMutation = useSendMarketingCampaign();
  const deleteMutation = useDeleteMarketingCampaign();
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  async function handleSend(id: string) {
    setActionError(null);
    try {
      await sendMutation.mutateAsync(id);
    } catch (sendError) {
      setActionError(getErrorMessage(sendError, 'ส่งอีเมลไม่สำเร็จ'));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="อีเมลการตลาด"
        description="สร้างและส่งอีเมลถึงลูกค้าที่สมัครรับข่าวสาร"
        action={
          <Button asChild>
            <Link href="/admin/marketing/emails/new">สร้างแคมเปญ</Link>
          </Button>
        }
      />

      <MarketingEmailSubNav />

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {getErrorMessage(error, 'โหลดรายการไม่สำเร็จ')}
        </p>
      ) : null}

      {actionError ? (
        <p className="text-sm text-danger" role="alert">
          {actionError}
        </p>
      ) : null}

      {isLoading ? <p className="text-sm text-muted-foreground">กำลังโหลด…</p> : null}

      {!isLoading && items.length > 0 ? (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {items.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div>
                <Link
                  href={`/admin/marketing/emails/${c.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {c.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {STATUS_LABEL[c.status] ?? c.status}
                  {c.eligibleRecipientCount != null && c.status === MarketingCampaignStatus.Draft
                    ? ` · ผู้รับ ${c.eligibleRecipientCount} คน`
                    : null}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <Button
                  size="sm"
                  disabled={sendMutation.isPending}
                  aria-busy={sendMutation.isPending}
                  onClick={() => void handleSend(c.id)}
                >
                  ส่งทันที
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/admin/marketing/emails/${c.id}`}>แก้ไข</Link>
                </Button>
                {c.status !== MarketingCampaignStatus.Sending ? (
                  <ConfirmDeleteButton
                    confirmLabel={c.name.trim() || 'แคมเปญนี้'}
                    title="ลบแคมเปญ"
                    description="แคมเปญนี้และประวัติการส่งจะถูกลบถาวร"
                    isDeleting={deleteMutation.isPending}
                    onConfirm={async () => {
                      await deleteMutation.mutateAsync(c.id);
                    }}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {!isLoading && items.length === 0 && !error ? (
        <p className="text-sm text-muted-foreground">ยังไม่มีแคมเปญ</p>
      ) : null}

      {total > 20 ? (
        <div className="flex gap-2">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ก่อนหน้า
          </Button>
          <Button
            variant="secondary"
            disabled={page * 20 >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            ถัดไป
          </Button>
        </div>
      ) : null}
    </div>
  );
}
