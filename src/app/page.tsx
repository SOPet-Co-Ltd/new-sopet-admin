'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { hasClientSession } from '@/lib/api/client';
import { getPostLoginPath, useCurrentUser } from '@/hooks/useAuth';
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
    if (user?.role) {
      router.replace(getPostLoginPath(user));
    }
  }, [hasHydrated, hasToken, isAuthenticated, router, user]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">กำลังเปลี่ยนหน้า...</p>
    </div>
  );
}
