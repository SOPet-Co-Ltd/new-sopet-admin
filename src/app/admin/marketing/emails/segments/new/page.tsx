'use client';

import { useRouter } from 'next/navigation';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingSegmentForm } from '@/components/admin/marketing/marketing-segment-form';
import { useCreateMarketingSegment } from '@/hooks/useMarketingEmail';

export default function NewMarketingSegmentPage() {
  const router = useRouter();
  const createMutation = useCreateMarketingSegment();

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />
      <MarketingSegmentForm
        title="สร้างกลุ่มลูกค้า"
        initial={{ name: '', filter: {} }}
        saving={createMutation.isPending}
        onSave={async (values) => {
          const result = await createMutation.mutateAsync({
            name: values.name,
            filter: values.filter,
          });
          return result.id;
        }}
        onSaved={(id) => router.push(`/admin/marketing/emails/segments/${id}`)}
      />
    </div>
  );
}
