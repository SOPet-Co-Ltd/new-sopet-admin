'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { PendingPortalInvitationsCard } from '@/components/pending-portal-invitations-card';
import { AccessAndStoresSection } from '@/components/profile/access-and-stores-section';
import { PersonalInfoSection } from '@/components/profile/personal-info-section';
import { PreferencesSection } from '@/components/profile/preferences-section';
import { SecuritySection } from '@/components/profile/security-section';
import { useCurrentUser, useLogout } from '@/hooks/useAuth';
import { getActivePortal } from '@/lib/auth/admin-portal-access';

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || '';
  if (!source) return '?';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${Array.from(parts[0])[0] ?? ''}${Array.from(parts[1])[0] ?? ''}`.toUpperCase();
  }
  return Array.from(source).slice(0, 2).join('').toUpperCase();
}

export function UserProfilePageContent() {
  const { user } = useCurrentUser();
  const logout = useLogout();
  const [photoDraft, setPhotoDraft] = useState<string | null>(null);

  const photoUrl = photoDraft ?? user?.profilePhotoUrl ?? '';
  const activePortal = getActivePortal(user?.role);
  const portalLabel = activePortal === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้ขาย';
  const displayName = user?.fullName?.trim() || 'โปรไฟล์';

  return (
    <div className="mx-auto w-full max-w-5xl pb-8">
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt=""
              className="size-14 shrink-0 rounded-full border border-border object-cover sm:size-16"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-tint font-display text-lg font-semibold text-primary-deep sm:size-16"
            >
              {getInitials(user?.fullName, user?.email)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate font-display text-2xl font-semibold text-ink">
                {displayName}
              </h1>
              <Badge className="bg-surface text-muted-foreground border border-border">
                {portalLabel}
              </Badge>
            </div>
            {user?.email ? (
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{user.email}</p>
            ) : (
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                จัดการข้อมูลบัญชี ความปลอดภัย และสิทธิ์การเข้าถึงของคุณ
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="divide-y divide-border">
        <PersonalInfoSection
          user={user}
          photoDraft={photoDraft}
          onPhotoDraftChange={setPhotoDraft}
        />

        <SecuritySection />

        <AccessAndStoresSection user={user} />

        <section aria-label="คำเชิญที่รอการตอบรับ" className="py-7 sm:py-8">
          <PendingPortalInvitationsCard includeStoreInvitations />
        </section>

        <PreferencesSection onLogout={logout} />
      </div>
    </div>
  );
}
