import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MarketingTemplateForm } from '@/components/admin/marketing/marketing-template-form';

const mockOnSave = vi.fn();

describe('MarketingTemplateForm', () => {
  it('saves template fields when valid', async () => {
    const user = userEvent.setup();
    mockOnSave.mockReset();
    mockOnSave.mockResolvedValue('tpl-new');

    render(
      <MarketingTemplateForm
        title="เทมเพลต"
        initial={{
          name: 'โปรโมชัน',
          subjectTemplate: 'หัวข้อ',
          previewText: '',
          bodyHtml: '<p>สวัสดี {{customerName}}</p>',
        }}
        saving={false}
        onSave={mockOnSave}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith({
        name: 'โปรโมชัน',
        subjectTemplate: 'หัวข้อ',
        previewText: '',
        bodyHtml: '<p>สวัสดี {{customerName}}</p>',
      });
    });
  });
});
