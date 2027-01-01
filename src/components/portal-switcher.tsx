'use client';

import { useState } from 'react';
import { HiArrowsRightLeft } from 'react-icons/hi2';
import { getDashboardPath, useCurrentUser, useSwitchPortal } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/api/errors';
import { getActivePortal, hasMultiplePortals } from '@/lib/auth/admin-portal-access';
import { cn } from '@/lib/utils';
import type { PortalType } from '@/types';

const PORTAL_LABELS: Record<PortalType, string> = {
  admin: 'ผู้ดูแลระบบ',
  vendor: 'ผู้ขาย',
};

export function PortalSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { user } = useCurrentUser();
  const switchPortal = useSwitchPortal();
  const [targetPortal, setTargetPortal] = useState<PortalType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!hasMultiplePortals(user)) {
    return null;
  }

  const activePortal = getActivePortal(user?.role);
  const otherPortal: PortalType = activePortal === 'admin' ? 'vendor' : 'admin';

  async function handleSwitch(target: PortalType) {
    if (target === activePortal || targetPortal !== null) {
      return;
    }

    setErrorMessage(null);
    setTargetPortal(target);
    try {
      const result = await switchPortal.mutateAsync({ portal: target });
      window.location.assign(getDashboardPath(result.user.role));
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'ไม่สามารถสลับพอร์ทัลได้'));
      setTargetPortal(null);
    }
  }

  if (collapsed) {
    const label = `สลับไปพอร์ทัล${PORTAL_LABELS[otherPortal]}`;
    return (
      <button
        type="button"
        onClick={() => void handleSwitch(otherPortal)}
        disabled={targetPortal !== null}
        aria-busy={targetPortal !== null}
        aria-label={label}
        title={label}
        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-tint hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
      >
        <HiArrowsRightLeft className="size-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="space-y-1">
      <div
        role="group"
        aria-label="สลับพอร์ทัล"
        className="grid grid-cols-2 gap-0.5 rounded-lg bg-surface p-0.5"
      >
        {(['admin', 'vendor'] as const).map((portal) => {
          const isActive = activePortal === portal;
          const isBusy = targetPortal === portal;
          return (
            <button
              key={portal}
              type="button"
              aria-pressed={isActive}
              aria-busy={isBusy}
              disabled={targetPortal !== null}
              onClick={() => void handleSwitch(portal)}
              className={cn(
                'min-h-8 rounded-md px-2 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed',
                isActive
                  ? 'bg-card font-semibold text-ink shadow-xs'
                  : 'font-medium text-muted-foreground hover:text-ink',
              )}
            >
              {isBusy ? 'กำลังสลับ...' : PORTAL_LABELS[portal]}
            </button>
          );
        })}
      </div>
      {errorMessage ? (
        <p role="alert" className="px-1 text-[11px] text-danger">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
