import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { MarketingCampaignForm } from '@/components/admin/marketing/marketing-campaign-form';
import { MarketingCampaignAudience } from '@/lib/graphql/generated/graphql';

const { audiencePreview, previewInputs } = vi.hoisted(() => ({
  audiencePreview: {
    total: 0,
    items: [] as { id: string; fullName: string; email: string }[],
  },
  previewInputs: [] as Array<unknown>,
}));

const mockOnSave = vi.fn();
const mockOnSend = vi.fn();

vi.mock('@/hooks/useMarketingEmail', () => ({
  useMarketingSegments: () => ({
    data: [{ id: 'seg-1', name: 'สมัครใหม่ 30 วัน' }],
  }),
  useMarketingTemplates: () => ({
    data: [
      {
        id: 'tpl-1',
        name: 'โปรโมชัน',
        subjectTemplate: 'ข่าวจาก Sopet',
        previewText: 'พิเศษวันนี้',
        bodyHtml: '<p>สวัสดี {{customerName}}</p>',
      },
    ],
  }),
  usePreviewMarketingAudience: (input: unknown) => {
    previewInputs.push(input);
    return {
      data: audiencePreview,
      isLoading: false,
    };
  },
}));

vi.mock('@/hooks/useAdminCustomers', () => ({
  useAdminCustomers: () => ({ data: { items: [] } }),
}));

const baseInitial = {
  name: '',
  subject: '',
  previewText: '',
  bodyHtml: '<p>สวัสดี {{customerName}}</p>',
  audience: MarketingCampaignAudience.AllSubscribers,
  segmentId: '',
  manualCustomerIds: [] as string[],
};

function renderForm(overrides?: Partial<Parameters<typeof MarketingCampaignForm>[0]>) {
  mockOnSave.mockReset();
  mockOnSend.mockReset();
  mockOnSave.mockResolvedValue('campaign-1');
  render(
    <MarketingCampaignForm
      initial={baseInitial}
      saving={false}
      sending={false}
      onSave={mockOnSave}
      onSend={mockOnSend}
      {...overrides}
    />,
  );
}

describe('MarketingCampaignForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    audiencePreview.total = 0;
    audiencePreview.items = [];
    previewInputs.length = 0;
  });

  it('previews the form audience for a saved campaign', () => {
    renderForm({
      campaignId: 'campaign-1',
      initial: { ...baseInitial, subject: 'ข่าวจาก Sopet' },
    });

    expect(previewInputs.at(-1)).toEqual({
      audience: MarketingCampaignAudience.AllSubscribers,
      segmentId: undefined,
      manualCustomerIds: undefined,
    });
  });

  it('disables send when eligible recipient count is zero', () => {
    renderForm({
      initial: { ...baseInitial, subject: 'ข่าวจาก Sopet' },
    });
    expect(screen.getByRole('button', { name: /ส่งทันที \(0\)/ })).toBeDisabled();
    expect(screen.getByText(/ยังไม่มีผู้รับที่สมัครรับข่าวสาร/)).toBeInTheDocument();
  });

  it('sends now when the campaign has a subject and recipients', async () => {
    audiencePreview.total = 2;
    const user = userEvent.setup();
    renderForm({
      initial: { ...baseInitial, subject: 'ข่าวจาก Sopet' },
    });

    await user.click(screen.getByRole('button', { name: /ส่งทันที \(2\)/ }));

    await waitFor(() => {
      expect(mockOnSend).toHaveBeenCalledWith('campaign-1');
    });
  });

  it('shows a delete action for a saved campaign', () => {
    renderForm({ campaignId: 'campaign-1', onDelete: vi.fn() });
    expect(screen.getByRole('button', { name: 'ลบ' })).toBeInTheDocument();
  });

  it('renders saved segment when audience is segment', () => {
    renderForm({
      initial: {
        ...baseInitial,
        audience: MarketingCampaignAudience.Segment,
        segmentId: 'seg-1',
      },
    });
    expect(screen.getByText('สมัครใหม่ 30 วัน')).toBeInTheDocument();
  });

  it('includes manualCustomerIds when saving manual audience', async () => {
    const user = userEvent.setup();
    renderForm({
      initial: {
        ...baseInitial,
        audience: MarketingCampaignAudience.Manual,
        manualCustomerIds: ['cust-1'],
      },
      campaignId: 'campaign-1',
    });

    const subject = screen.getByLabelText(/หัวข้ออีเมล/);
    await user.clear(subject);
    await user.type(subject, 'หัวข้อทดสอบ');

    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalled();
    });

    const savedValues = mockOnSave.mock.calls[0][0];
    expect(savedValues.manualCustomerIds).toEqual(['cust-1']);
    expect(savedValues.audience).toBe(MarketingCampaignAudience.Manual);
  });

  it('blocks save when unknown placeholder is present', async () => {
    const user = userEvent.setup();
    renderForm({
      initial: {
        ...baseInitial,
        subject: 'Hello',
        bodyHtml: '<p>{{unknownVar}}</p>',
      },
    });

    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(mockOnSave).not.toHaveBeenCalled();
    expect(screen.getByText(/ตัวแปรที่ไม่รองรับ/)).toBeInTheDocument();
  });

  it('lists marketing templates in the template picker', () => {
    renderForm();
    expect(screen.getByRole('combobox', { name: 'เลือกเทมเพลตการตลาด' })).toBeInTheDocument();
  });

  it('saves without a schedule control', () => {
    renderForm();

    expect(screen.getByRole('button', { name: 'บันทึก' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'กำหนดเวลา' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'เลือกวันและเวลาส่ง' })).not.toBeInTheDocument();
  });
});
