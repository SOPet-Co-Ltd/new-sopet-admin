import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShowInPromotionListFields } from '@/components/promotions/show-in-promotion-list-fields';
import {
  getPromotionFormDefaults,
  promotionFormSchema,
  type PromotionFormValues,
} from '@/lib/validations/promotions';

function FormHarness({ defaultShowInList = true }: { defaultShowInList?: boolean }) {
  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionFormSchema),
    defaultValues: {
      ...getPromotionFormDefaults('percentage'),
      showInPromotionList: defaultShowInList,
    },
  });

  return <ShowInPromotionListFields control={form.control} idPrefix="test" />;
}

describe('ShowInPromotionListFields', () => {
  it('renders section and checkbox default checked (HC-006)', () => {
    render(<FormHarness />);

    expect(screen.getByRole('heading', { name: 'การแสดงที่หน้าชำระเงิน' })).toBeInTheDocument();
    const checkbox = screen.getByLabelText(/แสดงในรายการโปรโมชันที่หน้าชำระเงิน/);
    expect(checkbox).toBeChecked();
    expect(screen.queryAllByRole('switch')).toHaveLength(0);
  });

  it('shows off hint when unchecked', async () => {
    const user = userEvent.setup();
    render(<FormHarness />);

    const checkbox = screen.getByLabelText(/แสดงในรายการโปรโมชันที่หน้าชำระเงิน/);
    await user.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(
      screen.getByText('ปิดอยู่ = ลูกค้าต้องกรอกรหัสเอง และโปรโมชันจะไม่ถูกใช้อัตโนมัติ'),
    ).toBeInTheDocument();
  });
});
