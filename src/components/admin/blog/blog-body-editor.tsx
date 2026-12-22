'use client';

import dynamic from 'next/dynamic';
import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const BlogBodyBlockEditor = dynamic(
  () =>
    import('@/components/admin/blog/blog-body-block-editor').then((mod) => mod.BlogBodyBlockEditor),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex min-h-[200px] items-center px-3 py-2 text-sm text-muted-foreground"
        aria-hidden
      >
        กำลังโหลดตัวแก้ไข...
      </div>
    ),
  },
);

export type BlogBodyEditorProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  headerAction?: ReactNode;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

export function BlogBodyEditor({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  headerAction,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BlogBodyEditorProps) {
  const helpId = `${id}-help`;
  const describedBy = [ariaDescribedBy, helpId].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <div
        className={cn(
          'min-w-0 overflow-hidden rounded-lg border bg-white transition-colors duration-150 ease-out',
          'focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20',
          ariaInvalid
            ? 'border-danger focus-within:border-danger focus-within:ring-danger/20'
            : 'border-border',
          disabled && 'cursor-not-allowed bg-surface/80 opacity-60',
        )}
      >
        <BlogBodyBlockEditor
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy}
          headerAction={headerAction}
        />
      </div>
      <p id={helpId} className="mt-1.5 text-xs text-muted-foreground text-pretty">
        พิมพ์ / เพื่อเพิ่มหัวข้อ รายการ รูปภาพ หรือบล็อกอื่น ๆ
      </p>
    </div>
  );
}
