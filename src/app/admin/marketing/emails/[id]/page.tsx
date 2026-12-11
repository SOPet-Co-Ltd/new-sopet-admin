'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingCampaignDeliveriesTable } from '@/components/admin/marketing/marketing-campaign-deliveries-table';
import { MarketingCampaignForm } from '@/components/admin/marketing/marketing-campaign-form';
import { MarketingCampaignStatsGrid } from '@/components/admin/marketing/marketing-campaign-stats-grid';
import {
  useDeleteMarketingCampaign,
  useMarketingCampaign,
  useMarketingCampaignStats,
  useSendMarketingCampaign,
  useUpdateMarketingCampaign,
} from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
import {
  MarketingCampaignAudience,
  MarketingCampaignStatus,
} from '@/lib/graphql/generated/graphql';

const STATUS_PRESENTATION: Record<string, { label: string; badge: string }> = {
  [MarketingCampaignStatus.Draft]: { label: 'แบบร่าง', badge: 'draft' },
  [MarketingCampaignStatus.Scheduled]: { label: 'กำหนดส่ง', badge: 'pending_payment' },
  [MarketingCampaignStatus.Sending]: { label: 'กำลังส่ง', badge: 'processing' },
  [MarketingCampaignStatus.Sent]: { label: 'ส่งแล้ว', badge: 'delivered' },
  [MarketingCampaignStatus.Cancelled]: { label: 'ยกเลิก', badge: 'cancelled' },
  [MarketingCampaignStatus.Failed]: { label: 'ล้มเหลว', badge: 'cancelled' },
};

export default function EditMarketingEmailCampaignPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);
  const { data: campaign, isLoading, error } = useMarketingCampaign(id);
  const updateMutation = useUpdateMarketingCampaign();
  const sendMutation = useSendMarketingCampaign();
  const deleteMutation = useDeleteMarketingCampaign();
  const [actionError, setActionError] = useState<string | null>(null);
  const [deliveryPage, setDeliveryPage] = useState(1);

  const showStats =
    campaign?.status === MarketingCampaignStatus.Sent ||
    campaign?.status === MarketingCampaignStatus.Sending ||
    campaign?.status === MarketingCampaignStatus.Failed;
  const { data: stats } = useMarketingCampaignStats(id, Boolean(showStats));

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">กำลังโหลด…</p>;
  }
  if (error || !campaign) {
    return (
      <p className="text-sm text-danger" role="alert">
        {getErrorMessage(error, 'โหลดแคมเปญไม่สำเร็จ')}
      </p>
    );
  }

  const presentation = STATUS_PRESENTATION[campaign.status] ?? {
    label: campaign.status,
    badge: 'draft',
  };
  const campaignIsSending = campaign.status === MarketingCampaignStatus.Sending;

  async function handleDelete() {
    await deleteMutation.mutateAsync(id);
    router.push('/admin/marketing/emails/campaigns');
  }

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />

      {stats ? <MarketingCampaignStatsGrid stats={stats} /> : null}

      <MarketingCampaignDeliveriesTable
        campaignId={id}
        enabled={Boolean(showStats)}
        page={deliveryPage}
        onPageChange={setDeliveryPage}
      />

      {actionError ? (
        <p className="text-sm text-danger" role="alert">
          {actionError}
        </p>
      ) : null}

      <MarketingCampaignForm
        campaignId={id}
        title={campaign.name}
        statusLabel={presentation.label}
        statusBadge={presentation.badge}
        initial={{
          name: campaign.name,
          subject: campaign.subject,
          previewText: campaign.previewText ?? '',
          bodyHtml: campaign.bodyHtml,
          audience: campaign.audience,
          segmentId: campaign.segmentId ?? '',
          manualCustomerIds: campaign.manualCustomerIds ?? [],
        }}
        saving={updateMutation.isPending}
        sending={sendMutation.isPending || campaignIsSending}
        deleting={deleteMutation.isPending}
        onDelete={handleDelete}
        onSave={async (values) => {
          await updateMutation.mutateAsync({
            id,
            input: {
              name: values.name,
              subject: values.subject,
              previewText: values.previewText,
              bodyHtml: values.bodyHtml,
              audience: values.audience,
              segmentId: values.segmentId,
              manualCustomerIds:
                values.audience === MarketingCampaignAudience.Manual
                  ? values.manualCustomerIds
                  : [],
            },
          });
        }}
        onSend={async (campaignId) => {
          setActionError(null);
          try {
            await sendMutation.mutateAsync(campaignId);
            router.refresh();
          } catch (sendError) {
            setActionError(getErrorMessage(sendError, 'ส่งอีเมลไม่สำเร็จ'));
            throw sendError;
          }
        }}
      />
    </div>
  );
}
