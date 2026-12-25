'use client';

import Link from 'next/link';
import { type KeyboardEvent, useRef } from 'react';
import { cn } from '@/lib/utils';

export type UnderlineTabItem<T extends string = string> = {
  id: T;
  label: string;
  badge?: number;
  /** Optional href renders a Next.js Link instead of a button. */
  href?: string;
  /** Optional DOM id for ARIA panel linking. */
  domId?: string;
  /** Optional controls attribute for ARIA panel linking. */
  controls?: string;
};

export function UnderlineTabs<T extends string = string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  className,
}: {
  tabs: UnderlineTabItem<T>[];
  activeId: T;
  onChange?: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | HTMLAnchorElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent, index: number) {
    if (tabs.length <= 1) return;
    let nextIndex = -1;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === -1) return;
    event.preventDefault();
    const target = tabs[nextIndex];
    refs.current[nextIndex]?.focus();
    if (target && !target.href && onChange) {
      onChange(target.id);
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex max-w-full gap-1 overflow-x-auto border-b border-border', className)}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeId;
        const baseClasses = cn(
          'relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-inset',
          isActive
            ? 'text-primary-deep after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary'
            : 'text-muted-foreground hover:text-ink',
        );
        const content = (
          <>
            <span>{tab.label}</span>
            {typeof tab.badge === 'number' && tab.badge > 0 ? (
              <span
                className={cn(
                  'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none',
                  isActive
                    ? 'bg-primary-soft text-primary-deep'
                    : 'bg-surface text-muted-foreground',
                )}
              >
                {tab.badge > 99 ? '99+' : tab.badge.toLocaleString('th-TH')}
              </span>
            ) : null}
          </>
        );

        if (tab.href) {
          return (
            <Link
              key={tab.id}
              ref={(el) => {
                refs.current[index] = el;
              }}
              href={tab.href}
              id={tab.domId}
              role="tab"
              aria-selected={isActive}
              aria-controls={tab.controls}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={baseClasses}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            id={tab.domId}
            role="tab"
            aria-selected={isActive}
            aria-controls={tab.controls}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={baseClasses}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
