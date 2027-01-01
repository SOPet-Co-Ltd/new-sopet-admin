'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import {
  useAcceptAdminInvitationAsExistingUser,
  useMyPendingAdminInvitations,
} from '@/hooks/useAdminTeam';
import { getDashboardPath, useCurrentUser, useSwitchPortal } from '@/hooks/useAuth';
import {
  useAcceptStoreInvitation,
  useDeclineStoreInvitation,
  useMyPendingStoreInvitations,
} from '@/hooks/useTeam';
import {
  useAcceptVendorInvitationAsExistingUser,
  useMyPendingVendorInvitations,
} from '@/hooks/useVendorInvitations';
import { getErrorMessage } from '@/lib/api/errors';
import { labelMembershipRole } from '@/lib/i18n/th';

function formatExpiry(iso: string): string {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

function labelAdminInviteRole(role: string): string {
  return role === 'marketing' ? 'การตลาด' : 'ผู้ดูแลระบบ';
}

type InvitationRowItem = {
  key: string;
  title: string;
  meta: string;
  onAccept: () => Promise<void>;
  onDecline?: () => Promise<void>;
};

export function PendingPortalInvitationsCard({
  includeStoreInvitations = false,
  hideWhenEmpty = false,
}: {
  includeStoreInvitations?: boolean;
  hideWhenEmpty?: boolean;
}) {
  const router = useRouter();
  const { show } = useToast();
  const { user } = useCurrentUser();
  const switchPortal = useSwitchPortal();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const needsAdmin = !user?.availablePortals?.includes('admin');
  const needsVendor = !user?.availablePortals?.includes('vendor');

  const {
    data: adminInvitations = [],
    isLoading: loadingAdmin,
    error: adminError,
  } = useMyPendingAdminInvitations(needsAdmin);
  const {
    data: vendorInvitations = [],
    isLoading: loadingVendor,
    error: vendorError,
  } = useMyPendingVendorInvitations(needsVendor);
  const {
    data: storeInvitations = [],
    isLoading: loadingStore,
    error: storeError,
  } = useMyPendingStoreInvitations(includeStoreInvitations);

  const acceptAdmin = useAcceptAdminInvitationAsExistingUser();
  const acceptVendor = useAcceptVendorInvitationAsExistingUser();
  const acceptStore = useAcceptStoreInvitation();
  const declineStore = useDeclineStoreInvitation();

  const isLoading =
    (needsAdmin && loadingAdmin) ||
    (needsVendor && loadingVendor) ||
    (includeStoreInvitations && loadingStore);
  const firstError =
    (needsAdmin ? adminError : null) ??
    (needsVendor ? vendorError : null) ??
    (includeStoreInvitations ? storeError : null);

  async function runAction(key: string, fn: () => Promise<void>, fallbackError: string) {
    setBusyKey(key);
    try {
      await fn();
    } catch (err) {
      show(getErrorMessage(err, fallbackError), 'error');
    } finally {
      setBusyKey(null);
    }
  }

  const rows: InvitationRowItem[] = [
    ...adminInvitations.map((inv) => {
      const key = `admin:${inv.token}`;
      return {
        key,
        title: 'คำเชิญเป็นผู้ดูแลระบบ',
        meta: `บทบาท: ${labelAdminInviteRole(inv.role)} · หมดอายุ ${formatExpiry(inv.expiresAt)}`,
        onAccept: () =>
          runAction(
            key,
            async () => {
              const result = await acceptAdmin.mutateAsync(inv.token);
              show('เพิ่มสิทธิ์ผู้ดูแลระบบแล้ว', 'success');
              router.push(getDashboardPath(result.user.role));
            },
            'ตอบรับคำเชิญไม่สำเร็จ',
          ),
      };
    }),
    ...vendorInvitations.flatMap((inv) => {
      const token = inv.token;
      if (!token) return [];
      const key = `vendor:${token}`;
      return [
        {
          key,
          title: 'คำเชิญเข้าร่วมเป็นผู้ขาย',
          meta: `หมดอายุ ${formatExpiry(inv.expiresAt)}`,
          onAccept: () =>
            runAction(
              key,
              async () => {
                await acceptVendor.mutateAsync(token);
                show('เพิ่มสิทธิ์ผู้ขายแล้ว', 'success');
                router.push('/vendor');
              },
              'ตอบรับคำเชิญไม่สำเร็จ',
            ),
        },
      ];
    }),
    ...(includeStoreInvitations
      ? storeInvitations.map((inv) => {
          const key = `store:${inv.token}`;
          return {
            key,
            title: `คำเชิญเข้าร่วมร้าน ${inv.storeName}`,
            meta: `บทบาท: ${labelMembershipRole(String(inv.role))} · หมดอายุ ${formatExpiry(inv.expiresAt)}`,
            onAccept: () =>
              runAction(
                key,
                async () => {
                  const member = await acceptStore.mutateAsync(inv.token);
                  show('ตอบรับคำเชิญเข้าร้านแล้ว', 'success');
                  if (user?.role !== 'vendor') {
                    await switchPortal.mutateAsync({ portal: 'vendor', storeId: member.storeId });
                    router.push('/vendor/stores');
                  }
                },
                'ตอบรับคำเชิญไม่สำเร็จ',
              ),
            onDecline: () =>
              runAction(
                key,
                async () => {
                  await declineStore.mutateAsync(inv.token);
                  show('ปฏิเสธคำเชิญแล้ว', 'success');
                },
                'ปฏิเสธคำเชิญไม่สำเร็จ',
              ),
          };
        })
      : []),
  ];

  if (hideWhenEmpty && !isLoading && !firstError && rows.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="border-b border-border px-5 py-4">
        <h2 className="font-display text-base font-medium text-ink">คำเชิญที่รอการตอบรับ</h2>
      </CardHeader>
      <CardBody className="py-2">
        {isLoading ? (
          <div className="my-2 h-14 animate-pulse rounded-lg bg-surface motion-reduce:animate-none" />
        ) : null}

        {firstError ? (
          <p role="alert" className="py-3 text-sm leading-relaxed text-danger">
            {getErrorMessage(firstError, 'โหลดคำเชิญไม่สำเร็จ')}
          </p>
        ) : null}

        {!isLoading && !firstError && rows.length === 0 ? (
          <p className="py-3 text-sm leading-relaxed text-muted-foreground">
            ไม่มีคำเชิญที่รอการตอบรับ
          </p>
        ) : null}

        {rows.length > 0 ? (
          <div className="divide-y divide-border">
            {rows.map((row) => {
              const isBusy = busyKey === row.key;
              return (
                <div
                  key={row.key}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-ink">{row.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{row.meta}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="min-h-9"
                      disabled={busyKey !== null}
                      aria-busy={isBusy}
                      onClick={() => void row.onAccept()}
                    >
                      {isBusy ? 'กำลังดำเนินการ...' : 'ตอบรับ'}
                    </Button>
                    {row.onDecline ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="min-h-9"
                        disabled={busyKey !== null}
                        onClick={() => void row.onDecline?.()}
                      >
                        ปฏิเสธ
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
