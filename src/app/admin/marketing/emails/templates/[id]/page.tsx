'use client';

import { useParams, useRouter } from 'next/navigation';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingTemplateForm } from '@/components/admin/marketing/marketing-template-form';
import {
  useDeleteMarketingTemplate,
  useMarketingTemplate,
  useUpdateMarketingTemplate,
} from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';

export default function EditMarketingTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);
  const { data: template, isLoading, error } = useMarketingTemplate(id);
  const updateMutation = useUpdateMarketingTemplate();
  const deleteMutation = useDeleteMarketingTemplate();

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">กำลังโหลด…</p>;
  }

  if (error || !template) {
    return (
      <p className="text-sm text-danger" role="alert">
        {getErrorMessage(error, 'โหลดเทมเพลตไม่สำเร็จ')}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />
      <MarketingTemplateForm
        title={template.name}
        initial={{
          name: template.name,
          subjectTemplate: template.subjectTemplate,
          previewText: template.previewText ?? '',
          bodyHtml: template.bodyHtml,
        }}
        saving={updateMutation.isPending}
        deleting={deleteMutation.isPending}
        onDelete={async () => {
          await deleteMutation.mutateAsync(id);
          router.push('/admin/marketing/emails/templates');
        }}
        onSave={async (values) => {
          await updateMutation.mutateAsync({
            id,
            input: {
              name: values.name,
              subjectTemplate: values.subjectTemplate,
              previewText: values.previewText,
              bodyHtml: values.bodyHtml,
            },
          });
        }}
      />
    </div>
  );
}
