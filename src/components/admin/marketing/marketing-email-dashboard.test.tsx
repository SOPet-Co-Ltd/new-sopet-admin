import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketingEmailDashboard } from '@/components/admin/marketing/marketing-email-dashboard';

vi.mock('@/hooks/useMarketingEmail', () => ({
  useMarketingEmailOverview: () => ({
    data: {
      segmentCount: 2,
      templateCount: 4,
      campaignTotal: 6,
      campaignDraftCount: 1,
      campaignSentCount: 4,
      campaignSendingCount: 0,
      campaignFailedCount: 1,
      deliveryTotals: {
        sent: 50,
        delivered: 48,
        opened: 20,
        clicked: 5,
        bounced: 0,
        failed: 1,
        skipped: 0,
      },
      recentCampaigns: [
        {
          id: 'c1',
          name: 'June promo',
          status: 'sent',
          stats: { sent: 10, opened: 4, clicked: 1, failed: 0 },
        },
      ],
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

describe('MarketingEmailDashboard', () => {
  it('shows recent campaign with stats', () => {
    render(<MarketingEmailDashboard />);
    expect(screen.getByText('June promo')).toBeInTheDocument();
    expect(screen.getByText(/ส่ง 10/)).toBeInTheDocument();
  });
});
