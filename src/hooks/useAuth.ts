'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login, switchPortal } from '@/lib/api/auth';
import { clearTokens } from '@/lib/api/client';
import { hasMultiplePortals } from '@/lib/auth/admin-portal-access';
import { applyAuthenticatedSession } from '@/lib/auth/apply-session';
import { runExclusiveAuth } from '@/lib/graphql/tokens';
import { clearAuthSession, resetSessionCaches } from '@/lib/auth-session';
import { useAuthStore } from '@/stores/auth.store';
import { useVendorStore } from '@/stores/vendor.store';
import type { LoginInput, LoginResult, PortalType, User } from '@/types';
import { useRouter } from 'next/navigation';

const PORTAL_ROLES = new Set(['admin', 'admin_staff', 'marketing', 'vendor']);

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<LoginResult, Error, LoginInput>({
    mutationFn: async (input) => {
      await clearTokens();
      useAuthStore.getState().clearAuth();
      useVendorStore.getState().clearVendor();
      return runExclusiveAuth(async () => {
        const result = await login(input);
        if (!PORTAL_ROLES.has(result.user.role)) {
          throw new Error('พอร์ทัลนี้สำหรับผู้ดูแลระบบและผู้ขายเท่านั้น');
        }
        await applyAuthenticatedSession(result.user);
        return result;
      });
    },
    onSuccess: () => {
      resetSessionCaches(queryClient);
    },
  });
}

export function useSwitchPortal() {
  const queryClient = useQueryClient();

  return useMutation<LoginResult, Error, { portal: PortalType; storeId?: string }>({
    mutationFn: async (input) => {
      return runExclusiveAuth(async () => {
        const result = await switchPortal(input);
        if (input.portal === 'admin') {
          useVendorStore.getState().clearVendor();
        }
        await applyAuthenticatedSession(result.user);
        return result;
      });
    },
    onSuccess: () => {
      resetSessionCaches(queryClient);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    clearAuthSession(queryClient);
    router.replace('/login');
  };
}

export function useCurrentUser() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return { user, isAuthenticated };
}

export function getDashboardPath(role?: string): string {
  if (role === 'admin') return '/admin/stores';
  if (role === 'marketing' || role === 'admin_staff') return '/admin/analytics';
  if (role === 'vendor') return '/vendor';
  return '/login';
}

export function getPostLoginPath(user?: Pick<User, 'role' | 'availablePortals'> | null): string {
  if (hasMultiplePortals(user)) {
    return '/select-portal';
  }
  return getDashboardPath(user?.role);
}
