import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EditMarketingEmailCampaignPage from './page';
import {
  MarketingCampaignAudience,
  MarketingCampaignStatus,
} from '@/lib/graphql/generated/graphql';

const mockUseParams = vi.fn(() => ({ id: 'camp-sent' }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useParams: () => mockUseParams(),
  usePathname: () => '/admin/marketing/emails/camp-sent',
}));

vi.mock('@/hooks/useMarketingEmail', () => ({
  useMarketingCampaign: () => ({
    data: {
      id: 'camp-sent',
      name: 'ข่าวเดือน',
      subject: 'หัวข้อ',
      previewText: '',
      bodyHtml: '<p>สวัสดี {{customerName}}</p>',
      status: MarketingCampaignStatus.Sent,
      audience: MarketingCampaignAudience.AllSubscribers,
      segmentId: null,
      manualCustomerIds: [],
    },
    isLoading: false,
    error: null,
  }),
  useMarketingCampaignStats: () => ({
    data: {
      sent: 10,
      delivered: 9,
      opened: 4,
      clicked: 1,
      bounced: 0,
      failed: 0,
      skipped: 0,
      unsubscribed: 0,
    },
  }),
  useMarketingCampaignDeliveries: () => ({
    data: {
      total: 1,
      items: [
        {
          id: 'del-1',
          email: 'user@example.com',
          status: 'delivered',
          failReason: null,
          skipReason: null,
          sentAt: '2026-01-01T00:00:00.000Z',
          openedAt: null,
          clickedAt: null,
        },
      ],
    },
    isLoading: false,
    error: null,
  }),
  useUpdateMarketingCampaign: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useSendMarketingCampaign: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteMarketingCampaign: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useMarketingSegments: () => ({ data: [] }),
  useMarketingTemplates: () => ({ data: [] }),
  usePreviewMarketingAudience: () => ({ data: { total: 0, items: [] }, isLoading: false }),
}));

vi.mock('@/hooks/useAdminCustomers', () => ({
  useAdminCustomers: () => ({ data: { items: [] } }),
}));

describe('EditMarketingEmailCampaignPage', () => {
  it('shows delivery analysis for a sent campaign', () => {
    render(<EditMarketingEmailCampaignPage />);
    expect(screen.getByRole('heading', { name: 'รายการส่ง (วิเคราะห์)' })).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
  });
});
