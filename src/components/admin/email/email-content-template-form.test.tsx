import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailContentTemplateForm } from '@/components/admin/email/email-content-template-form';
import { ToastProvider } from '@/components/ui/toast';
import type { EmailContentTemplate, EmailPreviewResult } from '@/lib/api/email-cms';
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

const containers = [
  {
    id: 'c1',
    name: 'Default',
    isDefault: true,
    htmlShell: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '',
    warnings: [],
  },
];

const PREVIEW_DEBOUNCE_MS = 600;

type PreviewHandler = (buffers: {
  subjectTemplate: string;
  bodyHtml: string;
  containerId: string;
  variablesJson: string;
}) => Promise<EmailPreviewResult>;

function renderFormWithUnstableOnPreview(onPreview: PreviewHandler) {
  function Harness() {
    const [, setParentTick] = useState(0);
    return (
      <EmailContentTemplateForm
        template={template}
        containers={containers}
        isSaving={false}
        onSave={vi.fn()}
        isPreviewing={false}
        onSendTest={vi.fn()}
        isSendingTest={false}
        onPreview={async (buffers) => {
          const result = await onPreview(buffers);
          setParentTick((tick) => tick + 1);
          return result;
        }}
      />
    );
  }

  return render(
    <ToastProvider>
      <Harness />
    </ToastProvider>,
  );
}

describe('EmailContentTemplateForm', () => {
  it('renders live preview pane on large layouts', () => {
    render(
      <ToastProvider>
        <EmailContentTemplateForm
          template={template}
          containers={containers}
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

  describe('live preview debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('fetches preview once after settle and not again when parent re-renders', async () => {
      const onPreview = vi.fn().mockResolvedValue({
        subject: 'หัวข้อ',
        html: '<p>ok</p>',
        missingPlaceholders: [],
      });

      renderFormWithUnstableOnPreview(onPreview);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(PREVIEW_DEBOUNCE_MS);
      });

      expect(onPreview).toHaveBeenCalledTimes(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(PREVIEW_DEBOUNCE_MS * 3);
      });

      expect(onPreview).toHaveBeenCalledTimes(1);

      fireEvent.change(screen.getByPlaceholderText('หัวข้ออีเมล'), {
        target: { value: 'หัวข้อใหม่' },
      });

      await act(async () => {
        await vi.advanceTimersByTimeAsync(PREVIEW_DEBOUNCE_MS);
      });

      expect(onPreview).toHaveBeenCalledTimes(2);
    });
  });
});
