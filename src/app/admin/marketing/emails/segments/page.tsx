'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { useMarketingSegments } from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';

export default function AdminMarketingSegmentsPage() {
  const { data: segments, isLoading, error } = useMarketingSegments();

  return (
    <div className="space-y-6">
      <PageHeader
        title="อีเมลการตลาด"
        description="จัดการกลุ่มลูกค้าที่บันทึกไว้สำหรับแคมเปญ"
        action={
          <Button asChild>
            <Link href="/admin/marketing/emails/segments/new">สร้างกลุ่มลูกค้า</Link>
          </Button>
        }
      />

      <MarketingEmailSubNav />

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {getErrorMessage(error, 'โหลดรายการไม่สำเร็จ')}
        </p>
      ) : null}

      {isLoading ? <p className="text-sm text-muted-foreground">กำลังโหลด…</p> : null}

      {!isLoading && (segments ?? []).length > 0 ? (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {(segments ?? []).map((segment) => (
            <li key={segment.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div>
                <Link
                  href={`/admin/marketing/emails/segments/${segment.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {segment.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {[
                    segment.registeredWithinDays != null
                      ? `สมัครภายใน ${segment.registeredWithinDays} วัน`
                      : null,
                    segment.hasPaidOrder ? 'เคยชำระเงิน' : null,
                    segment.neverOrdered ? 'ยังไม่สั่ง' : null,
                    segment.customerIds?.length ? `เลือก ${segment.customerIds.length} คน` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'ไม่มีเงื่อนไขเพิ่ม — ผู้สมัครทั้งหมด'}
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/admin/marketing/emails/segments/${segment.id}`}>แก้ไข</Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {!isLoading && !(segments ?? []).length && !error ? (
        <p className="text-sm text-muted-foreground">
          ยังไม่มีกลุ่มลูกค้า — สร้างกลุ่มเพื่อใช้ในแคมเปญ
        </p>
      ) : null}
    </div>
  );
}
