'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  HiArrowsPointingIn,
  HiArrowsPointingOut,
  HiComputerDesktop,
  HiDevicePhoneMobile,
} from 'react-icons/hi2';
import { cn } from '@/lib/utils';

export type EmailLivePreviewViewport = 'mobile' | 'desktop';

const VIEWPORTS: Array<{
  id: EmailLivePreviewViewport;
  label: string;
  width: number;
  icon: typeof HiDevicePhoneMobile;
}> = [
  { id: 'mobile', label: 'มือถือ', width: 390, icon: HiDevicePhoneMobile },
  { id: 'desktop', label: 'เดสก์ท็อป', width: 560, icon: HiComputerDesktop },
];

export function EmailLivePreviewPane({
  subject,
  html,
  isLoading,
  error,
  isStale,
  viewport,
  onViewportChange,
  fill = false,
}: {
  subject?: string | null;
  html: string | null;
  isLoading?: boolean;
  error?: string | null;
  isStale?: boolean;
  viewport: EmailLivePreviewViewport;
  onViewportChange: (viewport: EmailLivePreviewViewport) => void;
  /** Stretch iframe to fill the stage column (studio layout). */
  fill?: boolean;
}) {
  const titleId = useId();
  const emailFullscreenRef = useRef<HTMLDivElement>(null);
  const [emailFullscreen, setEmailFullscreen] = useState(false);
  const active = VIEWPORTS.find((item) => item.id === viewport) ?? VIEWPORTS[0];

  useEffect(() => {
    function onFullscreenChange() {
      if (document.fullscreenElement !== emailFullscreenRef.current) {
        setEmailFullscreen(false);
      }
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!emailFullscreen || !html) {
      return;
    }
    const node = emailFullscreenRef.current;
    if (!node || document.fullscreenElement === node) {
      return;
    }
    void node.requestFullscreen().catch(() => {
      // Overlay still covers the viewport if the browser blocks native fullscreen.
    });
  }, [emailFullscreen, html]);

  function openEmailFullscreen() {
    if (!html) {
      return;
    }
    setEmailFullscreen(true);
  }

  async function closeEmailFullscreen() {
    if (document.fullscreenElement === emailFullscreenRef.current) {
      await document.exitFullscreen().catch(() => {});
    }
    setEmailFullscreen(false);
  }

  return (
    <>
      <section
        aria-labelledby={titleId}
        className={cn(
          'flex min-h-0 flex-col bg-card',
          fill ? 'h-full' : 'rounded-xl border border-border shadow-[var(--shadow-card)]',
        )}
      >
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <h2 id={titleId} className="text-sm font-semibold text-ink">
              ตัวอย่างสด
            </h2>
            <p className="text-xs text-muted-foreground">อัปเดตอัตโนมัติเมื่อแก้ไข</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="ขนาดหน้าจอตัวอย่าง"
              className="inline-flex rounded-lg border border-border bg-surface/70 p-0.5"
            >
              {VIEWPORTS.map((item) => {
                const Icon = item.icon;
                const selected = item.id === viewport;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onViewportChange(item.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                      selected
                        ? 'bg-white text-ink shadow-sm'
                        : 'text-muted-foreground hover:text-ink',
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={openEmailFullscreen}
              disabled={!html}
              aria-label="ดูอีเมลเต็มหน้าจอ"
              title="ดูอีเมลเต็มหน้าจอ"
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface/70 text-muted-foreground transition-colors hover:bg-white hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <HiArrowsPointingOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          className={cn(
            'min-h-0 flex-1 bg-primary-tint',
            fill ? 'flex flex-col gap-2 overflow-hidden p-3' : 'space-y-2 overflow-auto p-4',
          )}
        >
          {subject ? (
            <div className="rounded-lg border border-border bg-white px-3 py-2 text-sm">
              <span className="text-muted-foreground">หัวข้อ: </span>
              <span className="font-medium text-ink">{subject}</span>
            </div>
          ) : null}

          {isStale && html ? (
            <p role="status" className="text-xs text-warning-text">
              กำลังรีเฟรชตัวอย่าง…
            </p>
          ) : null}

          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}

          <div className={cn('flex min-h-0 justify-center', fill ? 'min-h-0 flex-1 pb-0' : 'pb-1')}>
            <div
              className={cn(
                'relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-[max-width] duration-200',
                fill && 'min-h-0 flex-1',
                isLoading && !html && 'opacity-70',
              )}
              style={{ maxWidth: active.width }}
            >
              <div className="border-b border-border bg-surface/80 px-3 py-1.5 text-[11px] text-muted-foreground">
                {active.label} · {active.width}px
              </div>

              {isLoading && !html ? (
                <p
                  role="status"
                  className={cn(
                    'flex items-center justify-center px-4 text-center text-sm text-muted-foreground',
                    fill ? 'min-h-0 flex-1' : 'min-h-[360px]',
                  )}
                >
                  กำลังสร้างตัวอย่าง…
                </p>
              ) : null}

              {!html && !isLoading && !error ? (
                <p
                  className={cn(
                    'flex items-center justify-center px-4 text-center text-sm text-muted-foreground',
                    fill ? 'min-h-0 flex-1' : 'min-h-[360px]',
                  )}
                >
                  แก้ไขเนื้อหาเพื่อดูตัวอย่าง
                </p>
              ) : null}

              {html ? (
                <iframe
                  title="ตัวอย่างอีเมลสด"
                  srcDoc={html}
                  sandbox="allow-same-origin"
                  referrerPolicy="no-referrer"
                  className={cn('block w-full bg-white', fill && 'min-h-0 flex-1')}
                  style={fill ? { minHeight: 200 } : { height: 'min(65vh, 640px)', minHeight: 360 }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {emailFullscreen && html ? (
        <div
          ref={emailFullscreenRef}
          role="dialog"
          aria-modal="true"
          aria-label="ตัวอย่างอีเมลเต็มหน้าจอ"
          className="fixed inset-0 z-[200] flex flex-col bg-white"
        >
          <iframe
            title="ตัวอย่างอีเมลเต็มหน้าจอ"
            srcDoc={html}
            sandbox="allow-same-origin"
            referrerPolicy="no-referrer"
            className="block min-h-0 w-full flex-1 border-0 bg-white"
          />
          <button
            type="button"
            onClick={() => {
              void closeEmailFullscreen();
            }}
            className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/95 px-3 py-2 text-sm font-medium text-ink shadow-md backdrop-blur-sm transition-colors hover:bg-white"
          >
            <HiArrowsPointingIn className="size-4" aria-hidden="true" />
            ปิด
          </button>
        </div>
      ) : null}
    </>
  );
}
