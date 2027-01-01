'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiBuildingStorefront, HiChevronRight, HiShieldCheck } from 'react-icons/hi2';
import { Card, CardBody } from '@/components/ui/card';
import { getDashboardPath, useCurrentUser, useLogout, useSwitchPortal } from '@/hooks/useAuth';
import { hasClientSession } from '@/lib/api/client';
import { getErrorMessage } from '@/lib/api/errors';
import { getActivePortal, hasMultiplePortals } from '@/lib/auth/admin-portal-access';
import { useAuthStore } from '@/stores/auth.store';
import type { PortalType } from '@/types';

const PORTAL_OPTIONS: Array<{
  id: PortalType;
  title: string;
  description: string;
  Icon: typeof HiShieldCheck;
}> = [
  {
    id: 'admin',
    title: 'ผู้ดูแลระบบ',
    description: 'จัดการร้านค้า ผู้ขาย และการตั้งค่าแพลตฟอร์ม',
    Icon: HiShieldCheck,
  },
  {
    id: 'vendor',
    title: 'ผู้ขาย',
    description: 'จัดการสินค้า คำสั่งซื้อ และร้านค้าของคุณ',
    Icon: HiBuildingStorefront,
  },
];

export default function SelectPortalPage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const { user, isAuthenticated } = useCurrentUser();
  const switchPortal = useSwitchPortal();
  const logout = useLogout();
  const [selectingPortal, setSelectingPortal] = useState<PortalType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasToken = typeof window !== 'undefined' && hasClientSession();
  const canSwitch = hasMultiplePortals(user);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated || !hasToken || !user) {
      router.replace('/login');
      return;
    }
    if (!canSwitch) {
      router.replace(getDashboardPath(user.role));
    }
  }, [canSwitch, hasHydrated, hasToken, isAuthenticated, router, user]);

  async function handleSelectPortal(target: PortalType) {
    if (!user || selectingPortal) return;

    setErrorMessage(null);
    setSelectingPortal(target);

    try {
      if (getActivePortal(user.role) === target) {
        window.location.assign(getDashboardPath(user.role));
        return;
      }

      const result = await switchPortal.mutateAsync({ portal: target });
      window.location.assign(getDashboardPath(result.user.role));
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'ไม่สามารถสลับพอร์ทัลได้ กรุณาลองใหม่อีกครั้ง'));
      setSelectingPortal(null);
    }
  }

  if (!hasHydrated || !isAuthenticated || !hasToken || !user || !canSwitch) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-cream"
        role="status"
        aria-live="polite"
      >
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <Card className="w-full max-w-md">
        <CardBody className="space-y-5">
          <div>
            <p className="font-display text-base font-semibold text-brand">SOPet</p>
            <h1 className="mt-1.5 font-display text-xl font-semibold text-ink">
              เลือกพอร์ทัลที่ต้องการใช้งาน
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          </div>

          {errorMessage ? (
            <p role="alert" className="text-sm text-danger">
              {errorMessage}
            </p>
          ) : null}

          <div
            className="divide-y divide-border overflow-hidden rounded-xl border border-border"
            role="group"
            aria-label="เลือกพอร์ทัล"
          >
            {PORTAL_OPTIONS.map(({ id, title, description, Icon }) => {
              const isBusy = selectingPortal === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={selectingPortal !== null}
                  aria-busy={isBusy}
                  onClick={() => void handleSelectPortal(id)}
                  className="flex min-h-16 w-full items-center gap-3.5 bg-white px-4 py-3.5 text-left transition-colors hover:bg-surface focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">
                      {isBusy ? 'กำลังเปลี่ยนพอร์ทัล...' : title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  <HiChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </CardBody>
      </Card>

      <button
        type="button"
        onClick={logout}
        className="mt-4 min-h-11 rounded-lg px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        ออกจากระบบ
      </button>
    </div>
  );
}
