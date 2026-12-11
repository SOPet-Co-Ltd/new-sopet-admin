'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { HiArrowLeft, HiEye } from 'react-icons/hi2';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmailAllowedPlaceholdersPanel } from '@/components/admin/email/email-allowed-placeholders-panel';
import { EmailHtmlDeveloperEditor } from '@/components/admin/email/email-html-developer-editor';
import { EmailPreviewModal } from '@/components/admin/email/email-preview-modal';
import { EmailValidationAlert } from '@/components/admin/email/email-validation-alert';
import { getErrorMessage } from '@/lib/api/errors';
import {
  buildMarketingClientPreview,
  MARKETING_PLACEHOLDER_INFOS,
} from '@/lib/marketing-email/preview';
import { collectMarketingContentErrors } from '@/lib/marketing-email/validation';
import { cn } from '@/lib/utils';

export type MarketingTemplateSaveValues = {
  name: string;
  subjectTemplate: string;
  previewText: string;
  bodyHtml: string;
};

type MarketingTemplateFormProps = {
  title: string;
  initial: MarketingTemplateSaveValues;
  saving: boolean;
  deleting?: boolean;
  onSave: (values: MarketingTemplateSaveValues) => Promise<string | void>;
  onDelete?: () => Promise<void>;
  onSaved?: (templateId: string) => void;
};

function AsideSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-xl border border-border bg-card px-4 py-4 shadow-[var(--shadow-card)]',
        className,
      )}
    >
      <header className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

export function MarketingTemplateForm({
  title,
  initial,
  saving,
  deleting = false,
  onSave,
  onDelete,
  onSaved,
}: MarketingTemplateFormProps) {
  const [name, setName] = useState(initial.name);
  const [subjectTemplate, setSubjectTemplate] = useState(initial.subjectTemplate);
  const [previewText, setPreviewText] = useState(initial.previewText);
  const [bodyHtml, setBodyHtml] = useState(initial.bodyHtml);
  const [isDirty, setIsDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const displayErrors = useMemo(
    () =>
      collectMarketingContentErrors({
        subject: subjectTemplate,
        previewText,
        bodyHtml,
      }),
    [subjectTemplate, previewText, bodyHtml],
  );

  const previewPayload = useMemo(
    () =>
      buildMarketingClientPreview({
        subject: subjectTemplate,
        previewText,
        bodyHtml,
      }),
    [subjectTemplate, previewText, bodyHtml],
  );

  function markDirty() {
    setIsDirty(true);
  }

  function insertPlaceholder(placeholderName: string) {
    const token = `{{${placeholderName}}}`;
    setBodyHtml((current) => (current ? `${current}${token}` : token));
    markDirty();
  }

  async function handleSave() {
    setSaveError(null);
    if (displayErrors.length > 0) {
      return;
    }
    if (!name.trim()) {
      setSaveError('ใส่ชื่อเทมเพลต');
      return;
    }
    try {
      const id = await onSave({
        name: name.trim(),
        subjectTemplate,
        previewText,
        bodyHtml,
      });
      setIsDirty(false);
      if (typeof id === 'string' && onSaved) {
        onSaved(id);
      }
    } catch (error) {
      setSaveError(getErrorMessage(error, 'บันทึกไม่สำเร็จ'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/marketing/emails/templates" aria-label="กลับไปรายการเทมเพลต">
              <HiArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => setPreviewOpen(true)}>
            <HiEye className="size-4" />
            ดูตัวอย่าง
          </Button>
          {onDelete ? (
            <ConfirmDeleteButton
              confirmLabel={name.trim() || 'เทมเพลตนี้'}
              title="ลบเทมเพลต"
              description="แคมเปญที่สร้างไปแล้วจะไม่ถูกลบ"
              isDeleting={deleting}
              onConfirm={onDelete}
            />
          ) : null}
          <Button
            type="button"
            disabled={saving || displayErrors.length > 0}
            aria-busy={saving}
            onClick={() => void handleSave()}
          >
            บันทึก
          </Button>
        </div>
      </div>

      {saveError ? (
        <p className="text-sm text-danger" role="alert">
          {saveError}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <div>
            <Label htmlFor="template-subject">หัวข้ออีเมล</Label>
            <Input
              id="template-subject"
              className="mt-1.5"
              value={subjectTemplate}
              onChange={(e) => {
                setSubjectTemplate(e.target.value);
                markDirty();
              }}
            />
          </div>
          <div>
            <Label htmlFor="template-preview">ข้อความตัวอย่าง (preview)</Label>
            <Input
              id="template-preview"
              className="mt-1.5"
              value={previewText}
              onChange={(e) => {
                setPreviewText(e.target.value);
                markDirty();
              }}
            />
          </div>
          <EmailHtmlDeveloperEditor
            id="marketing-template-body"
            label="เนื้อหาอีเมล (HTML)"
            value={bodyHtml}
            onChange={(value) => {
              setBodyHtml(value);
              markDirty();
            }}
            minHeight={400}
            required
            invalid={displayErrors.length > 0}
          />
          <EmailValidationAlert errors={displayErrors} />
        </div>

        <aside className="space-y-4">
          <AsideSection title="ชื่อเทมเพลต" description="ใช้ในรายการแอดมินและตอนเริ่มแคมเปญ">
            <Input
              id="template-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                markDirty();
              }}
              placeholder="เช่น โปรโมชันรายเดือน"
            />
          </AsideSection>
          <AsideSection title="ตัวแปร" description="คลิกเพื่อแทรกเข้าเนื้อหา HTML">
            <EmailAllowedPlaceholdersPanel
              placeholders={[...MARKETING_PLACEHOLDER_INFOS]}
              onInsert={insertPlaceholder}
              hideTitle
            />
          </AsideSection>
        </aside>
      </div>

      <EmailPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        subject={previewPayload.subject}
        html={previewPayload.html}
        isDirty={isDirty}
      />
    </div>
  );
}
