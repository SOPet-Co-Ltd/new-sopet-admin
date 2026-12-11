'use client';

import { useParams, useRouter } from 'next/navigation';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingSegmentForm } from '@/components/admin/marketing/marketing-segment-form';
import {
  useDeleteMarketingSegment,
  useMarketingSegment,
  useUpdateMarketingSegment,
} from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';

export default function EditMarketingSegmentPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);
  const { data: segment, isLoading, error } = useMarketingSegment(id);
  const updateMutation = useUpdateMarketingSegment();
  const deleteMutation = useDeleteMarketingSegment();

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">กำลังโหลด…</p>;
  }

  if (error || !segment) {
    return (
      <p className="text-sm text-danger" role="alert">
        {getErrorMessage(error, 'โหลดกลุ่มลูกค้าไม่สำเร็จ')}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />
      <MarketingSegmentForm
        segmentId={id}
        title={segment.name}
        initial={{
          name: segment.name,
          filter: {
            registeredWithinDays: segment.registeredWithinDays ?? undefined,
            hasPaidOrder: segment.hasPaidOrder ?? undefined,
            neverOrdered: segment.neverOrdered ?? undefined,
            customerIds: segment.customerIds ?? undefined,
          },
        }}
        saving={updateMutation.isPending}
        deleting={deleteMutation.isPending}
        onDelete={async () => {
          await deleteMutation.mutateAsync(id);
          router.push('/admin/marketing/emails/segments');
        }}
        onSave={async (values) => {
          await updateMutation.mutateAsync({
            id,
            input: { name: values.name, filter: values.filter },
          });
        }}
      />
    </div>
  );
}
