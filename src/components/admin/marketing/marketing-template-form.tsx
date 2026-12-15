'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { HiEye } from 'react-icons/hi2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmailEditorSettingsDock } from '@/components/admin/email/email-editor-settings-dock';
import { EmailEditorStudioFrame } from '@/components/admin/email/email-editor-studio-frame';
import { EmailHtmlDeveloperEditor } from '@/components/admin/email/email-html-developer-editor';
import { EmailInsertRail } from '@/components/admin/email/email-insert-rail';
import {
  EmailLivePreviewPane,
  type EmailLivePreviewViewport,
} from '@/components/admin/email/email-live-preview-pane';
import { EmailPreviewModal } from '@/components/admin/email/email-preview-modal';
import { EmailValidationAlert } from '@/components/admin/email/email-validation-alert';
import { getErrorMessage } from '@/lib/api/errors';
import { buildPlaceholderToken } from '@/lib/email-cms/block-snippets';
import { insertTextInMonaco } from '@/lib/email-cms/monaco-insert';
import {
  buildMarketingClientPreview,
  MARKETING_PLACEHOLDER_INFOS,
} from '@/lib/marketing-email/preview';
import { collectMarketingContentErrors } from '@/lib/marketing-email/validation';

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
  const [liveViewport, setLiveViewport] = useState<EmailLivePreviewViewport>('mobile');

  const monacoRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);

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

  const insertIntoEditor = useCallback(
    (text: string) => {
      insertTextInMonaco(monacoRef.current, text, bodyHtml, (next) => {
        setBodyHtml(next);
        markDirty();
      });
    },
    [bodyHtml],
  );

  function insertPlaceholder(placeholderName: string) {
    insertIntoEditor(buildPlaceholderToken(placeholderName));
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

  const dockSummary = (
    <>
      <span className="truncate font-medium text-ink">{name.trim() || 'ยังไม่มีชื่อ'}</span>
      {previewText.trim() ? (
        <>
          <span aria-hidden="true"> · </span>
          <span className="truncate text-muted-foreground">{previewText.trim()}</span>
        </>
      ) : null}
    </>
  );

  const headerBadges = isDirty ? (
    <Badge status="archived" className="border-warning-text/20">
      ยังไม่บันทึก
    </Badge>
  ) : null;

  const headerActions = (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="lg:hidden"
        onClick={() => setPreviewOpen(true)}
      >
        <HiEye className="size-4" aria-hidden="true" />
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
        size="sm"
        disabled={saving || displayErrors.length > 0}
        aria-busy={saving}
        onClick={() => void handleSave()}
      >
        บันทึก
      </Button>
    </>
  );

  const editorColumn = (
    <>
      <div className="shrink-0 border-b border-border px-3 py-2.5 sm:px-4">
        <Label htmlFor="template-subject" className="sr-only">
          หัวข้ออีเมล
        </Label>
        <Input
          id="template-subject"
          value={subjectTemplate}
          onChange={(e) => {
            setSubjectTemplate(e.target.value);
            markDirty();
          }}
          className="border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          placeholder="หัวข้ออีเมล"
        />
      </div>

      <EmailInsertRail
        onInsertBlock={insertIntoEditor}
        placeholders={[...MARKETING_PLACEHOLDER_INFOS]}
        onInsertPlaceholder={insertPlaceholder}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <EmailHtmlDeveloperEditor
          id="marketing-template-body"
          label="เนื้อหาอีเมล (HTML)"
          value={bodyHtml}
          onChange={(value) => {
            setBodyHtml(value);
            markDirty();
          }}
          fillHeight
          required
          invalid={displayErrors.length > 0}
          describedById="marketing-template-form-errors"
          onEditorMount={(editor) => {
            monacoRef.current = editor;
          }}
        />
      </div>

      <div
        id="marketing-template-form-errors"
        className="shrink-0 space-y-2 border-t border-border px-4 py-2"
      >
        {saveError ? (
          <p className="text-sm text-danger" role="alert">
            {saveError}
          </p>
        ) : null}
        <EmailValidationAlert errors={displayErrors} />
      </div>

      <EmailEditorSettingsDock summary={dockSummary}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="template-name">ชื่อเทมเพลต</Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              ใช้ในรายการแอดมินและตอนเริ่มแคมเปญ
            </p>
            <Input
              id="template-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                markDirty();
              }}
              placeholder="เช่น โปรโมชันรายเดือน"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="template-preview">ข้อความตัวอย่าง (preview)</Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              ข้อความสั้นๆ ที่แสดงถัดจากหัวข้อในรายการอีเมล
            </p>
            <Input
              id="template-preview"
              value={previewText}
              onChange={(e) => {
                setPreviewText(e.target.value);
                markDirty();
              }}
              className="mt-1.5"
            />
          </div>
        </div>
      </EmailEditorSettingsDock>
    </>
  );

  const stageColumn = (
    <EmailLivePreviewPane
      subject={previewPayload.subject}
      html={previewPayload.html}
      viewport={liveViewport}
      onViewportChange={setLiveViewport}
      fill
    />
  );

  return (
    <>
      <EmailEditorStudioFrame
        backHref="/admin/marketing/emails/templates"
        backLabel="กลับไปรายการเทมเพลต"
        title={title}
        badges={headerBadges}
        headerActions={headerActions}
        editorColumn={editorColumn}
        stageColumn={stageColumn}
      />

      <EmailPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        subject={previewPayload.subject}
        html={previewPayload.html}
        isDirty={isDirty}
      />
    </>
  );
}
