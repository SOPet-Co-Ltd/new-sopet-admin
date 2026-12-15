'use client';

import { useId, type ReactNode } from 'react';
import { HiChevronUp } from 'react-icons/hi2';
import { cn } from '@/lib/utils';

export function EmailEditorSettingsDock({
  summary,
  children,
  defaultOpen = false,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const detailsId = useId();

  return (
    <details
      id={detailsId}
      open={defaultOpen}
      className={cn('group shrink-0 border-t border-border bg-card/80 backdrop-blur-sm', className)}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-2.5 marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 text-sm text-muted-foreground">{summary}</span>
        <span className="text-xs font-medium text-brand group-open:hidden">ตั้งค่า</span>
        <HiChevronUp
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="max-h-[min(40vh,320px)] space-y-4 overflow-y-auto border-t border-border px-4 py-4">
        {children}
      </div>
    </details>
  );
}
