'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { HiArrowLeft, HiEye, HiOutlineInformationCircle, HiXMark } from 'react-icons/hi2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmailAllowedPlaceholdersPanel } from '@/components/admin/email/email-allowed-placeholders-panel';
import { EmailHtmlDeveloperEditor } from '@/components/admin/email/email-html-developer-editor';
import { EmailPreviewModal } from '@/components/admin/email/email-preview-modal';
import { EmailValidationAlert } from '@/components/admin/email/email-validation-alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAdminCustomers } from '@/hooks/useAdminCustomers';
import {
  useMarketingSegments,
  useMarketingTemplates,
  usePreviewMarketingAudience,
} from '@/hooks/useMarketingEmail';
import { getErrorMessage } from '@/lib/api/errors';
import {
  buildMarketingClientPreview,
  MARKETING_PLACEHOLDER_INFOS,
} from '@/lib/marketing-email/preview';
import { collectMarketingContentErrors } from '@/lib/marketing-email/validation';
import {
  MarketingCampaignAudience,
  type PreviewMarketingAudienceInput,
} from '@/lib/graphql/generated/graphql';
import { cn } from '@/lib/utils';

const AUDIENCE_ALL = MarketingCampaignAudience.AllSubscribers;
const AUDIENCE_SEGMENT = MarketingCampaignAudience.Segment;
const AUDIENCE_MANUAL = MarketingCampaignAudience.Manual;

export type MarketingCampaignSaveValues = {
  name: string;
  subject: string;
  previewText: string;
  bodyHtml: string;
  audience: MarketingCampaignAudience;
  segmentId: string | null;
  manualCustomerIds: string[];
};

type SelectedCustomer = {
  id: string;
  fullName?: string | null;
  email?: string | null;
};

type MarketingCampaignFormProps = {
  campaignId?: string;
  title?: string;
  initial: MarketingCampaignSaveValues;
  saving: boolean;
  sending: boolean;
  deleting?: boolean;
  statusLabel?: string;
  statusBadge?: string;
  onSave: (values: MarketingCampaignSaveValues) => Promise<string | void>;
  onSend: (campaignId: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  onSaved?: (campaignId: string) => void;
};

function sendBlockReason(input: {
  audience: MarketingCampaignAudience;
  segmentId: string;
  manualCount: number;
  subject: string;
  bodyHtml: string;
  eligibleTotal: number;
}): string | null {
  if (!input.subject.trim() || !input.bodyHtml.trim()) {
    return 'ใส่หัวข้อและเนื้อหาก่อนส่งทันที';
  }
  if (input.audience === AUDIENCE_SEGMENT && !input.segmentId) {
    return 'เลือกเซกเมนต์ก่อนส่งทันที';
  }
  if (input.audience === AUDIENCE_MANUAL && input.manualCount === 0) {
    return 'เลือกผู้รับอย่างน้อย 1 คนก่อนส่งทันที';
  }
  if (input.eligibleTotal <= 0) {
    return 'ยังไม่มีผู้รับที่สมัครรับข่าวสาร — ส่งทันทีจะใช้ได้เมื่อมีผู้รับอย่างน้อย 1 คน';
  }
  return null;
}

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

function buildPreviewInput(
  audience: MarketingCampaignAudience,
  segmentId: string | null,
  manualCustomerIds: string[],
): PreviewMarketingAudienceInput | null {
  const resolvedSegmentId = segmentId?.trim() ?? '';
  if (audience === AUDIENCE_SEGMENT && !resolvedSegmentId) {
    return null;
  }
  if (audience === AUDIENCE_MANUAL && manualCustomerIds.length === 0) {
    return null;
  }
  return {
    audience,
    segmentId: audience === AUDIENCE_SEGMENT ? resolvedSegmentId : undefined,
    manualCustomerIds: audience === AUDIENCE_MANUAL ? manualCustomerIds : undefined,
  };
}

export function MarketingCampaignForm({
  campaignId,
  title = 'สร้างแคมเปญอีเมล',
  initial,
  saving,
  sending,
  deleting = false,
  statusLabel = 'แบบร่าง',
  statusBadge = 'draft',
  onSave,
  onSend,
  onDelete,
  onSaved,
}: MarketingCampaignFormProps) {
  const { data: segments } = useMarketingSegments();
  const { data: templates } = useMarketingTemplates();

  const [name, setName] = useState(initial.name);
  const [subject, setSubject] = useState(initial.subject);
  const [previewText, setPreviewText] = useState(initial.previewText);
  const [bodyHtml, setBodyHtml] = useState(initial.bodyHtml);
  const [audience, setAudience] = useState(initial.audience);
  const [segmentId, setSegmentId] = useState(initial.segmentId ?? '');
  const [selectedCustomers, setSelectedCustomers] = useState<SelectedCustomer[]>(() =>
    initial.manualCustomerIds.map((id) => ({ id, fullName: null, email: null })),
  );
  const [customerSearch, setCustomerSearch] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const manualCustomerIds = useMemo(
    () => selectedCustomers.map((customer) => customer.id),
    [selectedCustomers],
  );

  const previewInput = useMemo(
    () => buildPreviewInput(audience, segmentId, manualCustomerIds),
    [audience, segmentId, manualCustomerIds],
  );

  const { data: audiencePreview, isLoading: audienceLoading } = usePreviewMarketingAudience(
    previewInput,
    1,
  );

  const eligibleTotal = audiencePreview?.total ?? 0;

  const customersSearchParams = useMemo(
    () => ({
      page: 1,
      limit: 8,
      search: customerSearch.trim() || undefined,
    }),
    [customerSearch],
  );
  const customerSearchEnabled = audience === AUDIENCE_MANUAL && customerSearch.trim().length >= 2;
  const { data: customerSearchResults } = useAdminCustomers(customersSearchParams, {
    enabled: customerSearchEnabled,
  });

  const displayedSelectedCustomers = useMemo(() => {
    const previewById = new Map(
      (audiencePreview?.items ?? []).map((row) => [row.id, row] as const),
    );
    return selectedCustomers.map((customer) => {
      const fromPreview = previewById.get(customer.id);
      if (!fromPreview) {
        return customer;
      }
      return {
        id: customer.id,
        fullName: fromPreview.fullName,
        email: fromPreview.email,
      };
    });
  }, [selectedCustomers, audiencePreview?.items]);

  const segmentOptions = useMemo(
    () => (segments ?? []).map((segment) => ({ id: segment.id, name: segment.name })),
    [segments],
  );

  const sendBlockedBecause = useMemo(
    () =>
      sendBlockReason({
        audience,
        segmentId,
        manualCount: manualCustomerIds.length,
        subject,
        bodyHtml,
        eligibleTotal,
      }),
    [audience, segmentId, manualCustomerIds.length, subject, bodyHtml, eligibleTotal],
  );
  const canSend = sendBlockedBecause === null;

  const previewPayload = useMemo(
    () => buildMarketingClientPreview({ subject, previewText, bodyHtml }),
    [subject, previewText, bodyHtml],
  );

  function markDirty() {
    setIsDirty(true);
    setSaveError(null);
  }

  function currentValues(): MarketingCampaignSaveValues {
    return {
      name,
      subject,
      previewText,
      bodyHtml,
      audience,
      segmentId: audience === AUDIENCE_SEGMENT ? segmentId || null : null,
      manualCustomerIds: audience === AUDIENCE_MANUAL ? manualCustomerIds : [],
    };
  }

  function insertPlaceholder(placeholderName: string) {
    const token = `{{${placeholderName}}}`;
    setBodyHtml((current) => {
      if (!current) {
        return token;
      }
      const needsSpace = !/\s$/.test(current);
      return `${current}${needsSpace ? '\n' : ''}${token}`;
    });
    markDirty();
  }

  async function persistCampaign(): Promise<string | void> {
    const validationErrors = collectMarketingContentErrors({
      subject,
      previewText,
      bodyHtml,
    });
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors([]);
    try {
      const id = await onSave(currentValues());
      setIsDirty(false);
      return id ?? campaignId;
    } catch (error) {
      setSaveError(getErrorMessage(error, 'บันทึกแคมเปญไม่สำเร็จ'));
      throw error;
    }
  }

  async function handleSaveDraft() {
    try {
      const id = await persistCampaign();
      const resolvedId = typeof id === 'string' ? id : campaignId;
      if (resolvedId) {
        onSaved?.(resolvedId);
      }
    } catch {
      // error surfaced via saveError
    }
  }

  async function handleSend() {
    let saved = false;
    try {
      const id = await persistCampaign();
      saved = true;
      const resolvedId = typeof id === 'string' ? id : campaignId;
      if (!resolvedId) {
        setSaveError('บันทึกแคมเปญก่อนส่งไม่สำเร็จ');
        return;
      }
      await onSend(resolvedId);
    } catch (error) {
      if (saved) {
        setSaveError(getErrorMessage(error, 'ส่งอีเมลไม่สำเร็จ'));
      }
    }
  }

  const displayErrors = [...errors, ...(saveError ? [saveError] : [])];

  return (
    <div className="pb-10">
      <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6">
        <div className="mb-2">
          <Link
            href="/admin/marketing/emails/campaigns"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-brand"
          >
            <HiArrowLeft className="size-3.5" aria-hidden="true" />
            กลับไปรายการแคมเปญ
          </Link>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <ComposerTitle
              title={name.trim() || title}
              isDirty={isDirty}
              statusLabel={statusLabel}
              statusBadge={statusBadge}
            />
            <p className="text-xs text-muted-foreground">
              ลูกค้าและผู้เยี่ยมชมที่มีอีเมลรับข่าวสารอัตโนมัติจนกว่าจะยกเลิก —
              ระบบจะแนบลิงก์ยกเลิกตอนส่ง
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {onDelete ? (
              <ConfirmDeleteButton
                confirmLabel={name.trim() || 'แคมเปญนี้'}
                title="ลบแคมเปญ"
                description="แคมเปญนี้และประวัติการส่งจะถูกลบถาวร"
                size="default"
                variant="outline"
                isDeleting={deleting}
                onConfirm={onDelete}
              />
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(true)}
              disabled={!bodyHtml.trim()}
            >
              <HiEye className="size-4" aria-hidden="true" />
              ดูตัวอย่าง
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={saving || sending}
              aria-busy={saving}
              onClick={() => void handleSaveDraft()}
            >
              {saving ? 'กำลังบันทึก…' : 'บันทึก'}
            </Button>
            <Button
              type="button"
              disabled={!canSend || sending || saving}
              aria-busy={sending}
              onClick={() => void handleSend()}
            >
              {sending ? 'กำลังส่ง…' : `ส่งทันที (${eligibleTotal})`}
            </Button>
          </div>
        </div>
        {sendBlockedBecause ? (
          <p className="mt-2 text-xs text-muted-foreground" role="status">
            {sendBlockedBecause}
          </p>
        ) : null}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div>
            <Label htmlFor="campaign-subject" required>
              หัวข้ออีเมล
            </Label>
            <Input
              id="campaign-subject"
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                markDirty();
              }}
              className="mt-1.5"
              placeholder="หัวข้อที่ผู้รับจะเห็นในกล่องจดหมาย"
            />
          </div>

          <div>
            <Label htmlFor="campaign-preview">ข้อความตัวอย่าง (preview)</Label>
            <Input
              id="campaign-preview"
              value={previewText}
              onChange={(event) => {
                setPreviewText(event.target.value);
                markDirty();
              }}
              className="mt-1.5"
              placeholder="ข้อความสั้นๆ ที่แสดงถัดจากหัวข้อในรายการอีเมล"
            />
          </div>

          <details className="group rounded-lg border border-border bg-surface/40 open:bg-surface/60">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground marker:content-none [&::-webkit-details-marker]:hidden">
              <HiOutlineInformationCircle
                className="size-4 shrink-0 text-info-text"
                aria-hidden="true"
              />
              <span className="font-medium text-ink">แนวทาง HTML ที่รองรับอีเมล</span>
              <span className="ml-auto text-xs text-muted-foreground group-open:hidden">แสดง</span>
              <span className="ml-auto hidden text-xs text-muted-foreground group-open:inline">
                ซ่อน
              </span>
            </summary>
            <ul className="space-y-1.5 border-t border-border px-3 py-3 pl-9 text-sm text-muted-foreground">
              <li>ใช้แท็กพื้นฐาน เช่น p, a, table และ inline styles</li>
              <li>
                ห้าม <code className="font-mono text-ink">&lt;script&gt;</code> / ฟอร์ม / event
                handlers
              </li>
              <li>
                คลิกตัวแปรด้านขวาเพื่อแทรก <code className="font-mono text-ink">{'{{…}}'}</code>
              </li>
            </ul>
          </details>

          <EmailHtmlDeveloperEditor
            id="marketing-campaign-body"
            label="เนื้อหาอีเมล (HTML)"
            value={bodyHtml}
            onChange={(value) => {
              setBodyHtml(value);
              markDirty();
            }}
            minHeight={480}
            required
            invalid={displayErrors.length > 0}
            describedById="marketing-campaign-form-errors"
          />

          <div id="marketing-campaign-form-errors">
            <EmailValidationAlert errors={displayErrors} />
          </div>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[7.5rem] xl:self-start">
          <AsideSection title="ชื่อแคมเปญ" description="ใช้ระบุในรายการแอดมินเท่านั้น">
            <Input
              id="campaign-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                markDirty();
              }}
              placeholder="เช่น โปรเดือนมิถุนายน"
            />
          </AsideSection>

          <AsideSection
            title="เริ่มจากเทมเพลต"
            description="เติมหัวข้อ ข้อความตัวอย่าง และ HTML — ไม่สร้างแคมเปญซ้ำ"
          >
            <p className="mb-2 text-xs">
              <Link href="/admin/marketing/emails/templates" className="text-brand hover:underline">
                จัดการเทมเพลต
              </Link>
            </p>
            <Select
              onValueChange={(templateId) => {
                const template = (templates ?? []).find((item) => item.id === templateId);
                if (!template) {
                  return;
                }
                setSubject(template.subjectTemplate);
                setPreviewText(template.previewText ?? '');
                setBodyHtml(template.bodyHtml);
                markDirty();
              }}
            >
              <SelectTrigger aria-label="เลือกเทมเพลตการตลาด">
                <SelectValue placeholder="เลือกเทมเพลต…" />
              </SelectTrigger>
              <SelectContent>
                {(templates ?? []).map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </AsideSection>

          <AsideSection title="กลุ่มผู้รับ">
            <p className="mb-3 text-xs text-muted-foreground">
              ลูกค้าและผู้เยี่ยมชมที่มีอีเมลรับข่าวสารอัตโนมัติ จนกว่าจะยกเลิก ·{' '}
              <Link href="/admin/marketing/emails/segments" className="text-brand hover:underline">
                จัดการกลุ่มลูกค้า
              </Link>
            </p>
            <Select
              value={audience}
              onValueChange={(value) => {
                setAudience(value as MarketingCampaignAudience);
                markDirty();
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={AUDIENCE_ALL}>ผู้สมัครรับข่าวสารทั้งหมด</SelectItem>
                <SelectItem value={AUDIENCE_SEGMENT}>กลุ่มที่บันทึกไว้ (เซกเมนต์)</SelectItem>
                <SelectItem value={AUDIENCE_MANUAL}>เลือกเอง (จากรายชื่อ)</SelectItem>
              </SelectContent>
            </Select>

            {audience === AUDIENCE_SEGMENT ? (
              <div className="mt-3 space-y-2">
                <Label>เซกเมนต์</Label>
                <Select
                  value={segmentId || undefined}
                  onValueChange={(value) => {
                    setSegmentId(value);
                    markDirty();
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกเซกเมนต์" />
                  </SelectTrigger>
                  <SelectContent>
                    {segmentOptions.map((segment) => (
                      <SelectItem key={segment.id} value={segment.id}>
                        {segment.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {segmentOptions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    ยังไม่มีเซกเมนต์ที่บันทึกไว้ —{' '}
                    <Link
                      href="/admin/marketing/emails/segments/new"
                      className="text-brand hover:underline"
                    >
                      สร้างกลุ่มลูกค้า
                    </Link>
                  </p>
                ) : null}
              </div>
            ) : null}

            {audience === AUDIENCE_MANUAL ? (
              <div className="mt-3 space-y-3">
                <div>
                  <Label htmlFor="campaign-customer-search">ค้นหาลูกค้า</Label>
                  <Input
                    id="campaign-customer-search"
                    value={customerSearch}
                    onChange={(event) => setCustomerSearch(event.target.value)}
                    placeholder="ชื่อหรืออีเมล (อย่างน้อย 2 ตัวอักษร)"
                    className="mt-1.5"
                  />
                </div>
                {customerSearch.trim().length >= 2 && customerSearchResults?.items.length ? (
                  <ul className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border bg-surface/50 p-2 text-sm">
                    {customerSearchResults.items.map((customer) => {
                      const selected = manualCustomerIds.includes(customer.id);
                      return (
                        <li key={customer.id}>
                          <button
                            type="button"
                            className={cn(
                              'w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-brand-tint',
                              selected && 'bg-brand-tint/60',
                            )}
                            onClick={() => {
                              if (selected) {
                                return;
                              }
                              setSelectedCustomers((current) => [
                                ...current,
                                {
                                  id: customer.id,
                                  fullName: customer.fullName,
                                  email: customer.email,
                                },
                              ]);
                              markDirty();
                            }}
                          >
                            <span className="font-medium text-ink">
                              {customer.fullName?.trim() || 'ลูกค้า'}
                            </span>
                            {customer.email ? (
                              <span className="text-muted-foreground"> · {customer.email}</span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {displayedSelectedCustomers.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {displayedSelectedCustomers.map((customer) => (
                      <li key={customer.id}>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs">
                          {customer.fullName?.trim() || customer.email || customer.id.slice(0, 8)}
                          <button
                            type="button"
                            className="rounded p-0.5 text-muted-foreground hover:text-danger"
                            aria-label="ลบผู้รับ"
                            onClick={() => {
                              setSelectedCustomers((current) =>
                                current.filter((item) => item.id !== customer.id),
                              );
                              markDirty();
                            }}
                          >
                            <HiXMark className="size-3.5" />
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">ยังไม่ได้เลือกผู้รับ</p>
                )}
              </div>
            ) : null}
          </AsideSection>

          <AsideSection title="ผู้รับที่มีสิทธิ์">
            <p className="text-sm font-medium text-ink">
              {audienceLoading ? 'กำลังคำนวณ…' : `${eligibleTotal} คน`}
            </p>
            {audiencePreview?.items?.length ? (
              <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                {audiencePreview.items.map((row) => (
                  <li key={row.id}>
                    {row.fullName?.trim() || 'ลูกค้า'}
                    {row.email ? ` · ${row.email}` : null}
                  </li>
                ))}
              </ul>
            ) : !audienceLoading && eligibleTotal === 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">ไม่พบผู้รับที่ตรงเงื่อนไข</p>
            ) : null}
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

function ComposerTitle({
  title,
  isDirty,
  statusLabel,
  statusBadge,
}: {
  title: string;
  isDirty: boolean;
  statusLabel: string;
  statusBadge: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl text-balance">
        {title}
      </h1>
      <Badge status={statusBadge}>{statusLabel}</Badge>
      {isDirty ? (
        <Badge status="archived" className="border-warning-text/20">
          ยังไม่บันทึก
        </Badge>
      ) : null}
    </div>
  );
}
