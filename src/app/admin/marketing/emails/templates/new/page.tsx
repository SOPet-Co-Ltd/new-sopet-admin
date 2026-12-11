'use client';

import { useRouter } from 'next/navigation';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingTemplateForm } from '@/components/admin/marketing/marketing-template-form';
import { useCreateMarketingTemplate } from '@/hooks/useMarketingEmail';

const DEFAULT_BODY = `<p>สวัสดี {{customerName}},</p>
<p>โปรโมชันพิเศษจาก Sopet — ช้อปสินค้าสำหรับสัตว์เลี้ยงได้ที่ <a href="https://sopet.co.th">sopet.co.th</a></p>`;

export default function NewMarketingTemplatePage() {
  const router = useRouter();
  const createMutation = useCreateMarketingTemplate();

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />
      <MarketingTemplateForm
        title="สร้างเทมเพลตแคมเปญ"
        initial={{
          name: '',
          subjectTemplate: 'ข่าวสารและโปรโมชันจาก Sopet',
          previewText: 'ข้อเสนอพิเศษสำหรับคุณ',
          bodyHtml: DEFAULT_BODY,
        }}
        saving={createMutation.isPending}
        onSave={async (values) => {
          const result = await createMutation.mutateAsync({
            name: values.name,
            subjectTemplate: values.subjectTemplate,
            previewText: values.previewText || undefined,
            bodyHtml: values.bodyHtml,
          });
          return result.id;
        }}
        onSaved={(id) => router.push(`/admin/marketing/emails/templates/${id}`)}
      />
    </div>
  );
}
