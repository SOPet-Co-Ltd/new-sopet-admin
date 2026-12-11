import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AdminMarketingCampaignsPage from './page';
import { MarketingCampaignStatus } from '@/lib/graphql/generated/graphql';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/marketing/emails/campaigns',
}));

const { campaignList } = vi.hoisted(() => ({
  campaignList: {
    items: [] as Array<{
      id: string;
      name: string;
      status: string;
      eligibleRecipientCount: number | null;
    }>,
    total: 0,
  },
}));

vi.mock('@/hooks/useMarketingEmail', () => ({
  useMarketingCampaigns: () => ({
    data: campaignList,
    isLoading: false,
    error: null,
  }),
  useSendMarketingCampaign: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteMarketingCampaign: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

describe('AdminMarketingCampaignsPage', () => {
  it('offers send now and delete on a draft campaign', () => {
    campaignList.items = [
      {
        id: 'camp-1',
        name: 'โปรเดือนมิถุนายน',
        status: MarketingCampaignStatus.Draft,
        eligibleRecipientCount: 2,
      },
    ];
    campaignList.total = 1;

    render(<AdminMarketingCampaignsPage />);

    expect(screen.getByRole('button', { name: 'ส่งทันที' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'ลบ' })).toBeEnabled();
  });
});
