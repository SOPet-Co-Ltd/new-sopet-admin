'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { MarketingEmailDashboard } from '@/components/admin/marketing/marketing-email-dashboard';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';

export default function AdminMarketingEmailsDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="อีเมลการตลาด"
        description="ภาพรวมแคมเปญ กลุ่มลูกค้า และผลการส่ง"
        action={
          <Button asChild>
            <Link href="/admin/marketing/emails/new">สร้างแคมเปญ</Link>
          </Button>
        }
      />

      <MarketingEmailSubNav />

      <MarketingEmailDashboard />
    </div>
  );
}
