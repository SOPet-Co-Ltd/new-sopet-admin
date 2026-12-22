'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { HiEye, HiPaperAirplane } from 'react-icons/hi2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import { EmailContainerPicker } from '@/components/admin/email/email-container-picker';
import { EmailEditorSettingsDock } from '@/components/admin/email/email-editor-settings-dock';
import { EmailEditorStudioFrame } from '@/components/admin/email/email-editor-studio-frame';
import { EmailHtmlDeveloperEditor } from '@/components/admin/email/email-html-developer-editor';
import { EmailInsertRail } from '@/components/admin/email/email-insert-rail';
import {
  EmailLivePreviewPane,
  type EmailLivePreviewViewport,
} from '@/components/admin/email/email-live-preview-pane';
import { EmailPreviewModal } from '@/components/admin/email/email-preview-modal';
import { EmailSampleVarsForm } from '@/components/admin/email/email-sample-vars-form';
import { EmailValidationAlert } from '@/components/admin/email/email-validation-alert';
import type {
  EmailContainer,
  EmailContentTemplate,
  EmailPreviewResult,
  UpdateEmailContentTemplateInput,
} from '@/lib/api/email-cms';
import { buildPlaceholderToken } from '@/lib/email-cms/block-snippets';
import { insertTextInMonaco } from '@/lib/email-cms/monaco-insert';
import { validateContentTemplateField } from '@/lib/email-cms/validation';
import { getErrorMessage } from '@/lib/api/errors';

const PREVIEW_DEBOUNCE_MS = 600;

export function EmailContentTemplateForm({
  template,
  containers,
  containersLoading,
  isSaving,
  onSave,
  onPreview,
  isPreviewing,
  onSendTest,
  isSendingTest,
}: {
  template: EmailContentTemplate;
  containers: EmailContainer[];
  containersLoading?: boolean;
  isSaving: boolean;
  onSave: (input: UpdateEmailContentTemplateInput) => Promise<void>;
  onPreview: (buffers: {
    subjectTemplate: string;
    bodyHtml: string;
    containerId: string;
    variablesJson: string;
  }) => Promise<EmailPreviewResult>;
  isPreviewing: boolean;
  onSendTest: (input: {
    toEmail: string;
    subjectTemplate: string;
    bodyHtml: string;
    containerId: string;
    variablesJson: string;
  }) => Promise<boolean>;
  isSendingTest: boolean;
}) {
  const { show } = useToast();
  const [name, setName] = useState(template.name);
  const [subjectTemplate, setSubjectTemplate] = useState(template.subjectTemplate);
  const [bodyHtml, setBodyHtml] = useState(template.bodyHtml);
  const [containerId, setContainerId] = useState(template.containerId);
  const [enabled, setEnabled] = useState(template.enabled);
  const [sampleVars, setSampleVars] = useState<Record<string, string>>(() =>
    Object.fromEntries(template.allowedPlaceholders.map((p) => [p.name, p.sample])),
  );
  const [testEmail, setTestEmail] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<EmailPreviewResult | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewStale, setPreviewStale] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [testSendError, setTestSendError] = useState<string | null>(null);
  const [liveViewport, setLiveViewport] = useState<EmailLivePreviewViewport>('mobile');

  const monacoRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);

  const allowedNames = useMemo(
    () => template.allowedPlaceholders.map((p) => p.name),
    [template.allowedPlaceholders],
  );

  const containerName = useMemo(
    () => containers.find((c) => c.id === containerId)?.name ?? 'ยังไม่เลือกคอนเทนเนอร์',
    [containerId, containers],
  );

  function markDirty() {
    setIsDirty(true);
    setPreviewStale(true);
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

  const refreshPreview = useCallback(async () => {
    if (!containerId) {
      return null;
    }
    setPreviewError(null);
    try {
      const result = await onPreview({
        subjectTemplate,
        bodyHtml,
        containerId,
        variablesJson: JSON.stringify(sampleVars),
      });
      setPreview(result);
      setPreviewStale(false);
      return result;
    } catch (error) {
      setPreviewError(getErrorMessage(error, 'สร้างตัวอย่างไม่สำเร็จ'));
      return null;
    }
  }, [bodyHtml, containerId, onPreview, sampleVars, subjectTemplate]);

  const refreshPreviewRef = useRef(refreshPreview);
  useEffect(() => {
    refreshPreviewRef.current = refreshPreview;
  }, [refreshPreview]);

  useEffect(() => {
    if (!containerId) {
      return undefined;
    }
    const handle = window.setTimeout(() => {
      void refreshPreviewRef.current();
    }, PREVIEW_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [bodyHtml, containerId, sampleVars, subjectTemplate]);

  async function handleOpenPreview() {
    setPreviewOpen(true);
    if (!preview || previewStale) {
      await refreshPreview();
    }
  }

  async function handleSendTest() {
    setTestSendError(null);
    const to = testEmail.trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setTestSendError('กรุณากรอกอีเมลปลายทางให้ถูกต้อง');
      return;
    }
    if (!containerId) {
      setTestSendError('กรุณาเลือกคอนเทนเนอร์ก่อนส่งทดสอบ');
      return;
    }

    try {
      await onSendTest({
        toEmail: to,
        subjectTemplate,
        bodyHtml,
        containerId,
        variablesJson: JSON.stringify(sampleVars),
      });
      show(`ส่งอีเมลทดสอบไปที่ ${to} แล้ว (หัวข้อขึ้นต้นด้วย [ทดสอบ])`, 'success');
    } catch (error) {
      const message = getErrorMessage(error, 'ส่งอีเมลทดสอบไม่สำเร็จ');
      setTestSendError(message);
      show(message, 'error');
    }
  }

  async function handleSave() {
    setErrors([]);

    const clientErrors: string[] = [];
    if (!name.trim()) {
      clientErrors.push('กรุณากรอกชื่อเทมเพลต');
    }

    const subjectValidation = validateContentTemplateField(subjectTemplate, allowedNames, {
      required: true,
    });
    const bodyValidation = validateContentTemplateField(bodyHtml, allowedNames, {
      required: true,
    });
    clientErrors.push(...subjectValidation.errors, ...bodyValidation.errors);

    if (!containerId) {
      clientErrors.push('กรุณาเลือกคอนเทนเนอร์');
    }

    if (clientErrors.length > 0) {
      setErrors(clientErrors);
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        subjectTemplate,
        bodyHtml,
        containerId,
        enabled,
      });
      setIsDirty(false);
    } catch (error) {
      setErrors([getErrorMessage(error, 'บันทึกเทมเพลตไม่สำเร็จ')]);
    }
  }

  const saveDisabled = !isDirty || isSaving;

  const dockSummary = (
    <>
      <span className="font-medium text-ink">{enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
      <span aria-hidden="true"> · </span>
      <span className="truncate">{containerName}</span>
    </>
  );

  const headerBadges = (
    <>
      <Badge className="font-mono text-[10px] uppercase tracking-wide">{template.key}</Badge>
      <Badge status={enabled ? 'published' : 'draft'}>{enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</Badge>
      {isDirty ? (
        <Badge status="archived" className="border-warning-text/20">
          ยังไม่บันทึก
        </Badge>
      ) : null}
    </>
  );

  const headerActions = (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="lg:hidden"
        onClick={() => {
          void handleOpenPreview();
        }}
        disabled={isPreviewing || !containerId}
        aria-busy={isPreviewing}
      >
        <HiEye className="size-4" aria-hidden="true" />
        ดูตัวอย่าง
      </Button>
      <Button
        type="button"
        size="sm"
        disabled={saveDisabled}
        aria-busy={isSaving}
        onClick={() => {
          void handleSave();
        }}
      >
        {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
      </Button>
    </>
  );

  const editorColumn = (
    <>
      <div className="shrink-0 border-b border-border px-3 py-2.5 sm:px-4">
        <Label htmlFor="email-template-subject" required className="sr-only">
          หัวข้ออีเมล
        </Label>
        <Input
          id="email-template-subject"
          value={subjectTemplate}
          onChange={(event) => {
            setSubjectTemplate(event.target.value);
            markDirty();
          }}
          className="border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          placeholder="หัวข้ออีเมล"
        />
      </div>

      <EmailInsertRail
        onInsertBlock={insertIntoEditor}
        placeholders={template.allowedPlaceholders}
        onInsertPlaceholder={insertPlaceholder}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <EmailHtmlDeveloperEditor
          id="email-template-body"
          label="HTML เนื้อหา"
          value={bodyHtml}
          onChange={(value) => {
            setBodyHtml(value);
            markDirty();
          }}
          fillHeight
          required
          invalid={errors.length > 0}
          describedById="email-template-form-errors"
          onEditorMount={(editor) => {
            monacoRef.current = editor;
          }}
        />
      </div>

      {errors.length > 0 ? (
        <div id="email-template-form-errors" className="shrink-0 border-t border-border px-4 py-2">
          <EmailValidationAlert errors={errors} warnings={template.warnings} />
        </div>
      ) : (
        <div id="email-template-form-errors" className="sr-only" />
      )}

      <EmailEditorSettingsDock summary={dockSummary}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-4 sm:col-span-2">
            <div>
              <Label htmlFor="email-template-name" required>
                ชื่อเทมเพลต
              </Label>
              <Input
                id="email-template-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  markDirty();
                }}
                className="mt-1.5"
              />
            </div>

            <label
              htmlFor="email-template-enabled"
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card px-3 py-3"
            >
              <input
                id="email-template-enabled"
                type="checkbox"
                role="switch"
                aria-checked={enabled}
                className="mt-0.5 h-4 w-4 rounded border-border accent-brand"
                checked={enabled}
                onChange={(event) => {
                  setEnabled(event.target.checked);
                  markDirty();
                }}
              />
              <span className="min-w-0 text-xs text-muted-foreground">
                <span className="block text-sm font-medium text-ink">เปิดใช้เทมเพลตนี้</span>
                {enabled ? 'ส่งจริงใช้เนื้อหานี้จากฐานข้อมูล' : 'ส่งจริงจะใช้เทมเพลตสำรองในระบบ'}
              </span>
            </label>

            <EmailContainerPicker
              id="email-template-container"
              containers={containers}
              value={containerId}
              onChange={(value) => {
                setContainerId(value);
                markDirty();
              }}
              isLoading={containersLoading}
              disabled={isSaving}
            />
          </div>

          <div className="space-y-4 sm:col-span-2">
            <EmailSampleVarsForm
              placeholders={template.allowedPlaceholders}
              values={sampleVars}
              dense
              onChange={(varName, value) => {
                setSampleVars((current) => ({ ...current, [varName]: value }));
                setPreviewStale(true);
              }}
            />
            <div className="space-y-2 border-t border-border pt-4">
              <Label htmlFor="email-template-test-to" required>
                ส่งทดสอบไปที่อีเมล
              </Label>
              <Input
                id="email-template-test-to"
                type="email"
                autoComplete="email"
                value={testEmail}
                onChange={(event) => {
                  setTestEmail(event.target.value);
                  setTestSendError(null);
                }}
                placeholder="you@example.com"
                className="text-sm"
              />
              {testSendError ? (
                <p role="alert" className="text-sm text-danger">
                  {testSendError}
                </p>
              ) : null}
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  void handleSendTest();
                }}
                disabled={isSendingTest || !containerId || !testEmail.trim()}
                aria-busy={isSendingTest}
              >
                <HiPaperAirplane className="size-4" aria-hidden="true" />
                {isSendingTest ? 'กำลังส่ง...' : 'ส่งอีเมลทดสอบ'}
              </Button>
            </div>
          </div>
        </div>
      </EmailEditorSettingsDock>
    </>
  );

  const stageColumn = (
    <EmailLivePreviewPane
      subject={preview?.subject ?? subjectTemplate}
      html={preview?.html ?? null}
      isLoading={isPreviewing}
      error={previewError}
      isStale={previewStale}
      viewport={liveViewport}
      onViewportChange={setLiveViewport}
      fill
    />
  );

  return (
    <>
      <EmailEditorStudioFrame
        backHref="/admin/email/templates"
        backLabel="กลับไปรายการเทมเพลต"
        title={name.trim() || template.name}
        badges={headerBadges}
        headerActions={headerActions}
        editorColumn={editorColumn}
        stageColumn={stageColumn}
      />

      <EmailPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        subject={preview?.subject ?? subjectTemplate}
        html={preview?.html ?? null}
        isLoading={isPreviewing}
        error={previewError}
        isDirty={previewStale}
        missingPlaceholders={preview?.missingPlaceholders}
        isRefreshing={isPreviewing}
        onRefresh={() => {
          void refreshPreview();
        }}
      />
    </>
  );
}
