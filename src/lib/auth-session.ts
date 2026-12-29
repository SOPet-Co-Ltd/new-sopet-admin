import type { QueryClient } from '@tanstack/react-query';
import { getMe } from '@/lib/api/auth';
import { clearTokens, hasClientSession } from '@/lib/api/client';
import { getApolloClient } from '@/lib/graphql/client';
import { useAuthStore } from '@/stores/auth.store';
import { useVendorStore } from '@/stores/vendor.store';
import type { User } from '@/types';

export const AUTH_SESSION_MESSAGE_KEY = 'sopet_auth_message';

/** Drops TanStack Query and Apollo caches so the next session cannot read prior user data. */
export function resetSessionCaches(queryClient: QueryClient): void {
  queryClient.clear();
  void getApolloClient().clearStore();
}

/**
 * Drops a persisted portal user when the browser has no session cookie.
 * Does not call logout — an in-flight logout response can wipe a login that
 * finishes first and bounce a correct sign-in back to this page.
 */
export function clearStaleClientSession(queryClient: QueryClient): void {
  if (hasClientSession()) {
    return;
  }
  useAuthStore.getState().clearAuth();
  useVendorStore.getState().clearVendor();
  resetSessionCaches(queryClient);
}

/** Clears tokens, persisted auth/vendor state, and all client-side data caches. */
export function clearAuthSession(queryClient: QueryClient): void {
  void clearTokens();
  useAuthStore.getState().clearAuth();
  useVendorStore.getState().clearVendor();
  resetSessionCaches(queryClient);
}

/**
 * Same as clearAuthSession, but awaits cookie clearing first so a subsequent
 * login or invite acceptance cannot race an in-flight logout request.
 */
export async function clearAuthSessionAsync(queryClient: QueryClient): Promise<void> {
  try {
    await clearTokens();
  } finally {
    useAuthStore.getState().clearAuth();
    useVendorStore.getState().clearVendor();
    resetSessionCaches(queryClient);
  }
}

/** Optimistically marks the current session user as email-verified. */
export function markEmailVerified(): void {
  const { user } = useAuthStore.getState();
  if (!user || user.emailVerified === true) {
    return;
  }
  useAuthStore.getState().setUser({ ...user, emailVerified: true });
}

/** Marks email verified locally and refreshes profile from `me` when possible. */
export async function syncEmailVerificationStatus(): Promise<void> {
  markEmailVerified();
  await refreshAuthUser();
}

/** Refreshes the persisted auth user from the `me` query when a session exists. */
export async function refreshAuthUser(): Promise<User | null> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) {
    return null;
  }

  if (!hasClientSession()) {
    return user;
  }

  try {
    const freshUser = await getMe();

    if (!useAuthStore.getState().isAuthenticated) {
      return null;
    }

    const mergedUser: User = {
      ...user,
      ...freshUser,
      storeId: freshUser.storeId ?? user.storeId,
    };
    useAuthStore.getState().setUser(mergedUser);
    return mergedUser;
  } catch {
    return user;
  }
}
