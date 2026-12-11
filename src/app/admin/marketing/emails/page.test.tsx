import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AdminMarketingEmailsDashboardPage from './page';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/marketing/emails',
}));

vi.mock('@/hooks/useMarketingEmail', () => ({
  useMarketingEmailOverview: () => ({
    data: {
      segmentCount: 1,
      templateCount: 3,
      campaignTotal: 5,
      campaignDraftCount: 2,
      campaignSentCount: 2,
      campaignSendingCount: 0,
      campaignFailedCount: 1,
      deliveryTotals: {
        sent: 100,
        delivered: 95,
        opened: 40,
        clicked: 10,
        bounced: 1,
        failed: 2,
        skipped: 0,
      },
      recentCampaigns: [],
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

describe('AdminMarketingEmailsDashboardPage', () => {
  it('shows dashboard overview tab and stat cards', () => {
    render(<AdminMarketingEmailsDashboardPage />);
    expect(screen.getByRole('link', { name: 'ภาพรวม' })).toHaveAttribute(
      'href',
      '/admin/marketing/emails',
    );
    expect(screen.getByRole('link', { name: 'แคมเปญ' })).toHaveAttribute(
      'href',
      '/admin/marketing/emails/campaigns',
    );
    expect(screen.getByText('แคมเปญทั้งหมด')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /แคมเปญทั้งหมด/ })).toHaveTextContent('5');
    expect(screen.getByText('ผลการส่ง (รวมทุกแคมเปญ)')).toBeInTheDocument();
  });
});
