'use client';

import { useRouter } from 'next/navigation';
import { MarketingEmailSubNav } from '@/components/admin/marketing/marketing-email-sub-nav';
import { MarketingCampaignForm } from '@/components/admin/marketing/marketing-campaign-form';
import { useCreateMarketingCampaign, useSendMarketingCampaign } from '@/hooks/useMarketingEmail';
import { MarketingCampaignAudience } from '@/lib/graphql/generated/graphql';

const DEFAULT_BODY = '<p>สวัสดี {{customerName}},</p><p>ข้อความจาก Sopet</p>';

export default function NewMarketingEmailCampaignPage() {
  const router = useRouter();
  const createMutation = useCreateMarketingCampaign();
  const sendMutation = useSendMarketingCampaign();

  return (
    <div className="space-y-6">
      <MarketingEmailSubNav />
      <MarketingCampaignForm
        initial={{
          name: '',
          subject: '',
          previewText: '',
          bodyHtml: DEFAULT_BODY,
          audience: MarketingCampaignAudience.AllSubscribers,
          segmentId: '',
          manualCustomerIds: [],
        }}
        saving={createMutation.isPending}
        sending={sendMutation.isPending}
        onSave={async (values) => {
          const created = await createMutation.mutateAsync({
            name: values.name.trim() || 'แคมเปญใหม่',
            subject: values.subject,
            previewText: values.previewText || undefined,
            bodyHtml: values.bodyHtml,
            audience: values.audience,
            segmentId: values.segmentId ?? undefined,
            manualCustomerIds:
              values.audience === MarketingCampaignAudience.Manual
                ? values.manualCustomerIds
                : undefined,
          });
          return created.id;
        }}
        onSend={async (campaignId) => {
          await sendMutation.mutateAsync(campaignId);
          router.push(`/admin/marketing/emails/${campaignId}`);
        }}
        onSaved={(campaignId) => {
          router.push(`/admin/marketing/emails/${campaignId}`);
        }}
      />
    </div>
  );
}
