'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/card';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { useMarketingTemplates } from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';

export default function AdminMarketingTemplatesPage() {
  const { data: templates, isLoading, error } = useMarketingTemplates();

  return (
    <div className="space-y-6">
      <PageHeader
        title="อีเมลการตลาด"
        description="จัดการเทมเพลตเนื้อหาสำหรับเริ่มสร้างแคมเปญ"
        action={
          <Button asChild>
            <Link href="/admin/marketing/emails/templates/new">สร้างเทมเพลต</Link>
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

      {!isLoading && (templates ?? []).length > 0 ? (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {(templates ?? []).map((template) => (
            <li key={template.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div>
                <Link
                  href={`/admin/marketing/emails/templates/${template.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {template.name}
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {template.subjectTemplate}
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/admin/marketing/emails/templates/${template.id}`}>แก้ไข</Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {!isLoading && !(templates ?? []).length && !error ? (
        <p className="text-sm text-muted-foreground">ยังไม่มีเทมเพลต</p>
      ) : null}
    </div>
  );
}
