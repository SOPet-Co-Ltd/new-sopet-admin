'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isMarketingAllowedAdminPath } from '@/lib/auth/admin-portal-access';
import { getFirstAllowedAdminPath, isAdminPathAllowed } from '@/lib/auth/permission-nav';
import { useCurrentUser } from '@/hooks/useAuth';
import { useAdminPermissions } from '@/hooks/usePermissions';

export function MarketingAdminRouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const { hasPermission, isOwner, isLoading } = useAdminPermissions();

  const restrictedStaff = user?.role === 'marketing' || user?.role === 'admin_staff';

  const pathAllowed = restrictedStaff
    ? user?.role === 'marketing'
      ? isMarketingAllowedAdminPath(pathname)
      : isAdminPathAllowed(pathname, hasPermission, isOwner)
    : true;

  const fallbackPath =
    user?.role === 'marketing'
      ? '/admin/analytics'
      : getFirstAllowedAdminPath(hasPermission, isOwner);

  useEffect(() => {
    if (!restrictedStaff || isLoading) {
      return;
    }
    if (!pathAllowed && fallbackPath !== pathname) {
      router.replace(fallbackPath);
    }
  }, [pathname, router, restrictedStaff, pathAllowed, isLoading, fallbackPath]);

  if (restrictedStaff && !pathAllowed) {
    return (
      <div
        className="flex min-h-[40vh] items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  return <>{children}</>;
}
