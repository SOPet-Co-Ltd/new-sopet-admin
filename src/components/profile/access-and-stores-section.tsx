'use client';

import Link from 'next/link';
import { PortalSwitcher } from '@/components/portal-switcher';
import { useMyStores } from '@/hooks/useMyStores';
import { getActivePortal, hasMultiplePortals } from '@/lib/auth/admin-portal-access';
import { labelMembershipRole } from '@/lib/i18n/th';
import type { User } from '@/types';
import { ProfileSection } from './profile-section';

export function AccessAndStoresSection({ user }: { user: User | null | undefined }) {
  const isVendor = user?.role === 'vendor';
  const { data: stores = [], isLoading } = useMyStores();
  const activePortal = getActivePortal(user?.role);
  const canSwitchPortals = hasMultiplePortals(user);
  const portalLabel = activePortal === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้ขาย';

  return (
    <ProfileSection
      id="profile-access"
      title="สิทธิ์และร้านค้า"
      description={
        isVendor
          ? 'พอร์ทัลที่ใช้งานอยู่และร้านค้าที่คุณมีสิทธิ์เข้าถึง'
          : 'พอร์ทัลที่บัญชีของคุณใช้งานอยู่ในขณะนี้'
      }
    >
      <div className="max-w-xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-ink">พอร์ทัลปัจจุบัน</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{portalLabel}</p>
          </div>
          {canSwitchPortals ? (
            <div className="w-full sm:w-52">
              <PortalSwitcher />
            </div>
          ) : null}
        </div>

        {isVendor ? (
          <div className="border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3 pb-3">
              <p className="text-sm font-medium text-ink">ร้านค้าของคุณ</p>
              <Link
                href="/vendor/stores"
                className="text-xs font-medium text-primary-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
              >
                จัดการร้านค้า
              </Link>
            </div>

            {isLoading ? (
              <div className="h-12 animate-pulse rounded-lg bg-surface motion-reduce:animate-none" />
            ) : stores.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-surface/60 px-4 py-4">
                <p className="text-sm text-muted-foreground">คุณยังไม่มีร้านค้าในบัญชีนี้</p>
                <Link
                  href="/vendor/stores"
                  className="mt-2 inline-block text-sm font-medium text-primary-deep hover:underline"
                >
                  ไปที่หน้าร้านค้า
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border rounded-xl border border-border bg-card">
                {stores.map((entry) => (
                  <li
                    key={entry.store.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <p className="truncate text-sm font-medium text-ink">{entry.store.name}</p>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {labelMembershipRole(String(entry.membershipRole))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </ProfileSection>
  );
}
