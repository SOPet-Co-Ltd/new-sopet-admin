'use client';

import { EmailAllowedPlaceholdersPanel } from '@/components/admin/email/email-allowed-placeholders-panel';
import { EmailBlockToolbar } from '@/components/admin/email/email-block-toolbar';
import type { EmailPlaceholderInfo } from '@/lib/api/email-cms';
import { cn } from '@/lib/utils';

export function EmailInsertRail({
  onInsertBlock,
  placeholders,
  onInsertPlaceholder,
  className,
}: {
  onInsertBlock: (html: string) => void;
  placeholders: EmailPlaceholderInfo[];
  onInsertPlaceholder: (name: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-surface/50 px-3 py-2',
        className,
      )}
    >
      <span className="shrink-0 text-xs font-medium text-muted-foreground">แทรก</span>
      <EmailBlockToolbar onInsert={onInsertBlock} className="shrink-0 flex-nowrap" />
      {placeholders.length > 0 ? (
        <div className="ml-1 flex shrink-0 items-center gap-2 border-l border-border pl-3">
          <EmailAllowedPlaceholdersPanel
            placeholders={placeholders}
            onInsert={onInsertPlaceholder}
            hideTitle
          />
        </div>
      ) : null}
    </div>
  );
}
