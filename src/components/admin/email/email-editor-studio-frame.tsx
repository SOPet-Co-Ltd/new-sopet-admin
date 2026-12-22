'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { HiArrowLeft } from 'react-icons/hi2';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function EmailEditorStudioFrame({
  backHref,
  backLabel,
  title,
  badges,
  headerActions,
  editorColumn,
  stageColumn,
  mobileStack,
  className,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  badges?: ReactNode;
  headerActions: ReactNode;
  /** Left column: subject, insert rail, monaco, dock */
  editorColumn: ReactNode;
  /** Right column live preview (lg+ only) */
  stageColumn?: ReactNode;
  /** Extra blocks below editor on small screens (e.g. modal trigger only) */
  mobileStack?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col bg-background lg:min-h-0 lg:flex-1', className)}>
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-card/90 px-3 py-2.5 backdrop-blur-sm sm:px-4">
        <Button variant="ghost" size="sm" className="shrink-0 px-2" asChild>
          <Link href={backHref} aria-label={backLabel}>
            <HiArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="truncate font-display text-base font-semibold text-ink sm:text-lg">
              {title}
            </h1>
            {badges}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {headerActions}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(420px,46%)] lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        <div className="flex min-h-[70vh] min-w-0 flex-col lg:min-h-0 lg:overflow-hidden">
          {editorColumn}
        </div>
        {stageColumn ? (
          <div className="hidden min-h-0 border-l border-border lg:flex lg:flex-col lg:overflow-hidden">
            {stageColumn}
          </div>
        ) : null}
      </div>

      {mobileStack ? (
        <div className="border-t border-border p-4 lg:hidden">{mobileStack}</div>
      ) : null}
    </div>
  );
}
