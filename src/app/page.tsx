'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { hasClientSession } from '@/lib/api/client';
import { getDashboardPath, useCurrentUser } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/auth.store';

export default function HomePage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const { user, isAuthenticated } = useCurrentUser();
  const hasToken = typeof window !== 'undefined' && hasClientSession();

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    if (!isAuthenticated || !hasToken) {
      router.replace('/login');
      return;
    }
    const role = user?.role;
    if (role) {
      router.replace(getDashboardPath(role));
    }
  }, [hasHydrated, hasToken, isAuthenticated, router, user]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">กำลังเปลี่ยนหน้า...</p>
    </div>
  );
}
