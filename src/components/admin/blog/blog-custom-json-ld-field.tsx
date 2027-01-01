'use client';

import { useMemo, useState } from 'react';
import type {
  Control,
  FieldErrors,
  UseFormClearErrors,
  UseFormRegister,
  UseFormSetValue,
} from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import { HiChevronDown } from 'react-icons/hi2';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES,
  MAX_BLOG_CUSTOM_JSON_LD_BLOCKS,
  MAX_BLOG_CUSTOM_JSON_LD_LENGTH,
  buildCustomJsonLdTemplate,
  formatCustomJsonLdString,
  insertCustomJsonLdTemplate,
  validateCustomJsonLdClient,
  type AllowedCustomJsonLdType,
} from '@/lib/validations/blog-json-ld';
import type { BlogPostFormValues } from '@/lib/validations/blog';
import { cn } from '@/lib/utils';

export type BlogCustomJsonLdFieldProps = {
  control: Control<BlogPostFormValues>;
  register: UseFormRegister<BlogPostFormValues>;
  setValue: UseFormSetValue<BlogPostFormValues>;
  clearErrors?: UseFormClearErrors<BlogPostFormValues>;
  errors: FieldErrors<BlogPostFormValues>;
  disabled?: boolean;
};

export function BlogCustomJsonLdField({
  control,
  register,
  setValue,
  clearErrors,
  errors,
  disabled = false,
}: BlogCustomJsonLdFieldProps) {
  const customJsonLd = useWatch({ control, name: 'customJsonLd' }) ?? '';
  const title = useWatch({ control, name: 'title' }) ?? '';
  const excerpt = useWatch({ control, name: 'excerpt' }) ?? '';
  const coverImageUrl = useWatch({ control, name: 'coverImageUrl' }) ?? null;

  const [actionError, setActionError] = useState<string | null>(null);
  const serverError = errors.customJsonLd?.message;
  const forceOpen = Boolean(serverError);
  const [open, setOpen] = useState(customJsonLd.trim().length > 0 || forceOpen);
  const isOpen = open || forceOpen;

  const validation = useMemo(() => validateCustomJsonLdClient(customJsonLd), [customJsonLd]);
  const liveError = validation.status === 'invalid' ? validation.message : null;
  const displayError = serverError ?? actionError ?? liveError;

  const summary = displayError
    ? 'Schema เสริม (JSON-LD) — ต้องแก้ไข'
    : validation.status === 'valid'
      ? `Schema เสริม (JSON-LD) — ${validation.types.join(', ')}`
      : 'Schema เสริม (JSON-LD)';

  const charCount = customJsonLd.length;
  const describedBy = displayError
    ? 'blog-custom-json-ld-hint blog-custom-json-ld-error'
    : validation.status === 'valid'
      ? 'blog-custom-json-ld-hint blog-custom-json-ld-status'
      : 'blog-custom-json-ld-hint';

  function handleInsertTemplate(type: AllowedCustomJsonLdType) {
    const template = buildCustomJsonLdTemplate(type, { title, excerpt, coverImageUrl });
    const result = insertCustomJsonLdTemplate(customJsonLd, template);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setActionError(null);
    clearErrors?.('customJsonLd');
    setValue('customJsonLd', result.value, { shouldDirty: true });
  }

  function handleFormat() {
    const result = formatCustomJsonLdString(customJsonLd);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setActionError(null);
    clearErrors?.('customJsonLd');
    setValue('customJsonLd', result.value, { shouldDirty: true });
  }

  function handleClear() {
    setActionError(null);
    clearErrors?.('customJsonLd');
    setValue('customJsonLd', '', { shouldDirty: true });
  }

  return (
    <details
      open={isOpen}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group rounded-lg border border-border [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium text-ink">
        <span className="min-w-0 text-pretty">{summary}</span>
        <HiChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-3 border-t border-border px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="blog-custom-json-ld">JSON-LD กำหนดเอง</Label>
          <span
            id="blog-custom-json-ld-count"
            className={cn(
              'shrink-0 text-xs text-muted-foreground',
              charCount > MAX_BLOG_CUSTOM_JSON_LD_LENGTH && 'text-danger',
            )}
            aria-live="polite"
          >
            {charCount.toLocaleString('th-TH')}/
            {MAX_BLOG_CUSTOM_JSON_LD_LENGTH.toLocaleString('th-TH')}
          </span>
        </div>

        <p id="blog-custom-json-ld-hint" className="text-xs text-muted-foreground text-pretty">
          รองรับเฉพาะ @type: {ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES.join(', ')} (สูงสุด{' '}
          {MAX_BLOG_CUSTOM_JSON_LD_BLOCKS.toLocaleString('th-TH')} รายการ) ระบบสร้าง BlogPosting,
          FAQPage และ BreadcrumbList ให้อัตโนมัติ และไม่อนุญาต review, aggregateRating หรือลิงก์แบบ
          javascript:/data:
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">แทรกเทมเพลต:</span>
            {ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES.map((type) => (
              <Button
                key={type}
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => handleInsertTemplate(type)}
              >
                {type}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || !customJsonLd.trim()}
              onClick={handleFormat}
            >
              จัดรูปแบบ
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || !customJsonLd.trim()}
              onClick={handleClear}
            >
              ล้าง
            </Button>
          </div>
        </div>

        <Textarea
          id="blog-custom-json-ld"
          rows={10}
          className="font-mono text-xs leading-relaxed"
          spellCheck={false}
          {...register('customJsonLd', {
            onChange: () => {
              if (actionError) {
                setActionError(null);
              }
              if (serverError) {
                clearErrors?.('customJsonLd');
              }
            },
          })}
          disabled={disabled}
          aria-invalid={Boolean(displayError)}
          aria-describedby={describedBy}
          placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "VideoObject",\n  "name": "ชื่อวิดีโอ",\n  "description": "คำอธิบายวิดีโอ"\n}`}
        />

        {displayError ? (
          <p id="blog-custom-json-ld-error" className="text-xs text-danger" role="alert">
            {displayError}
          </p>
        ) : validation.status === 'valid' ? (
          <p id="blog-custom-json-ld-status" className="text-xs text-success" role="status">
            ตรวจสอบผ่าน — ตรวจพบ: {validation.types.join(', ')}
          </p>
        ) : null}
      </div>
    </details>
  );
}
