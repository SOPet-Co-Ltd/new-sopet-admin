'use client';

import { EMAIL_BLOCK_SNIPPETS } from '@/lib/email-cms/block-snippets';
import { cn } from '@/lib/utils';

export function EmailBlockToolbar({
  onInsert,
  className,
}: {
  onInsert: (html: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn('flex flex-wrap gap-1.5', className)}
      role="toolbar"
      aria-label="แทรกบล็อก HTML"
    >
      {EMAIL_BLOCK_SNIPPETS.map((snippet) => (
        <button
          key={snippet.id}
          type="button"
          onClick={() => onInsert(snippet.html)}
          className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-brand/40 hover:bg-brand-tint hover:text-brand"
        >
          {snippet.label}
        </button>
      ))}
    </div>
  );
}
