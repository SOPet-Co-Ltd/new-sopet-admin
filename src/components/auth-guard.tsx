'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { hasClientSession } from '@/lib/api/client';
import { isAdminPortalLoginRole } from '@/lib/auth/admin-portal-access';
import { useAuthStore } from '@/stores/auth.store';

interface AuthGuardProps {
  children: ReactNode;
  /** Strict match for vendor portal. */
  requiredRole?: 'vendor';
  /** Admin dashboard: full admin or marketing staff. */
  adminPortal?: boolean;
}

export function AuthGuard({ children, requiredRole, adminPortal }: AuthGuardProps) {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasToken = typeof window !== 'undefined' ? hasClientSession() : false;

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !hasToken) {
      router.replace('/login');
      return;
    }

    const portalMismatch =
      (adminPortal && !isAdminPortalLoginRole(user?.role)) ||
      (requiredRole === 'vendor' && user?.role !== 'vendor');

    if (portalMismatch) {
      if (isAdminPortalLoginRole(user?.role)) {
        router.replace(
          user?.role === 'marketing' || user?.role === 'admin_staff'
            ? '/admin/analytics'
            : '/admin/stores',
        );
      } else if (user?.role === 'vendor') {
        router.replace('/vendor');
      } else {
        router.replace('/login');
      }
    }
  }, [adminPortal, hasHydrated, hasToken, isAuthenticated, requiredRole, router, user?.role]);

  // SOPET-M-14: never flash protected children before hydration.
  if (!hasHydrated) {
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

  if (!isAuthenticated || !hasToken) {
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

  const portalBlocked =
    (adminPortal && !isAdminPortalLoginRole(user?.role)) ||
    (requiredRole === 'vendor' && user?.role !== 'vendor');

  if (portalBlocked) {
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
