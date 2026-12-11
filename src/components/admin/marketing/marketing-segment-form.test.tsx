import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MarketingSegmentForm } from '@/components/admin/marketing/marketing-segment-form';

const mockOnSave = vi.fn();

vi.mock('@/hooks/useMarketingEmail', () => ({
  usePreviewMarketingAudience: () => ({
    data: { total: 3, items: [{ id: 'c1', fullName: 'ลูกค้า', email: 'a@b.com' }] },
    isLoading: false,
  }),
}));

vi.mock('@/hooks/useAdminCustomers', () => ({
  useAdminCustomers: () => ({ data: { items: [] } }),
}));

describe('MarketingSegmentForm', () => {
  it('saves segment name and filter', async () => {
    const user = userEvent.setup();
    mockOnSave.mockReset();
    mockOnSave.mockResolvedValue('seg-new');

    render(
      <MarketingSegmentForm
        title="สร้างกลุ่ม"
        initial={{ name: '', filter: {} }}
        saving={false}
        onSave={mockOnSave}
      />,
    );

    await user.type(screen.getByLabelText('ชื่อกลุ่ม'), 'VIP');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'VIP',
          filter: expect.any(Object),
        }),
      );
    });
    expect(screen.getByText('3 คน')).toBeInTheDocument();
    expect(
      screen.getByText('ลูกค้าและผู้เยี่ยมชมที่มีอีเมลรับข่าวสารอัตโนมัติ จนกว่าจะยกเลิก'),
    ).toBeInTheDocument();
  });

  it('keeps paid and never-ordered rules from both being on', async () => {
    const user = userEvent.setup();
    mockOnSave.mockReset();
    mockOnSave.mockResolvedValue('seg-new');

    render(
      <MarketingSegmentForm
        title="สร้างกลุ่ม"
        initial={{ name: 'ใหม่', filter: { hasPaidOrder: true } }}
        saving={false}
        onSave={mockOnSave}
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: 'ยังไม่เคยสั่งซื้อ' }));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          filter: expect.objectContaining({
            hasPaidOrder: undefined,
            neverOrdered: true,
          }),
        }),
      );
    });
  });
});
