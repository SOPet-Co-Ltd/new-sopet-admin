import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmailContentTemplateForm } from '@/components/admin/email/email-content-template-form';
import { ToastProvider } from '@/components/ui/toast';
import type { EmailContentTemplate } from '@/lib/api/email-cms';
import { EmailTemplateKey } from '@/lib/graphql/generated/graphql';

vi.mock('@/components/admin/email/email-html-developer-editor', () => ({
  EmailHtmlDeveloperEditor: ({
    label,
    onEditorMount,
  }: {
    label: string;
    onEditorMount?: (editor: unknown) => void;
  }) => {
    onEditorMount?.({
      getModel: () => ({ getValue: () => '' }),
      getSelection: () => null,
      executeEdits: vi.fn(),
      focus: vi.fn(),
    });
    return <div data-testid="mock-html-editor">{label}</div>;
  },
}));

const template: EmailContentTemplate = {
  id: 't1',
  key: EmailTemplateKey.AdminInvite,
  name: 'คำเชิญผู้ดูแลระบบ',
  subjectTemplate: 'หัวข้อ',
  bodyHtml: '<p>body</p>',
  textTemplate: '',
  containerId: 'c1',
  enabled: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  container: { id: 'c1', name: 'Default', isDefault: true },
  allowedPlaceholders: [
    { name: 'inviteUrl', sample: 'https://example.com', required: true, trustedHtml: false },
  ],
  warnings: [],
};

describe('EmailContentTemplateForm', () => {
  it('renders live preview pane on large layouts', () => {
    render(
      <ToastProvider>
        <EmailContentTemplateForm
          template={template}
          containers={[
            {
              id: 'c1',
              name: 'Default',
              isDefault: true,
              htmlShell: '',
              createdAt: '2026-01-01T00:00:00.000Z',
              updatedAt: '',
              warnings: [],
            },
          ]}
          isSaving={false}
          onSave={vi.fn()}
          onPreview={vi
            .fn()
            .mockResolvedValue({ subject: 'หัวข้อ', html: '<p>ok</p>', missingPlaceholders: [] })}
          isPreviewing={false}
          onSendTest={vi.fn()}
          isSendingTest={false}
        />
      </ToastProvider>,
    );

    expect(screen.getByText('ตัวอย่างสด')).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'แทรกบล็อก HTML' })).toBeInTheDocument();
    expect(screen.getByTestId('mock-html-editor')).toBeInTheDocument();
  });
});
