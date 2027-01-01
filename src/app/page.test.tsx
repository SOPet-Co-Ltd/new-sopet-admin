import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';

const mockReplace = vi.fn();
const mockAuthState = vi.hoisted(() => ({
  hasHydrated: false,
  isAuthenticated: false,
  user: null as { role: string } | null,
}));
const mockHasClientSession = vi.hoisted(() => ({ value: false }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/lib/api/client', () => ({
  hasClientSession: () => mockHasClientSession.value,
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => ({
    user: mockAuthState.user,
    isAuthenticated: mockAuthState.isAuthenticated,
  }),
  getDashboardPath: (role?: string) => {
    if (role === 'admin') return '/admin/stores';
    if (role === 'marketing' || role === 'admin_staff') return '/admin/analytics';
    if (role === 'vendor') return '/vendor';
    return '/login';
  },
  getPostLoginPath: (user?: { role?: string; availablePortals?: string[] } | null) => {
    if (user?.availablePortals?.includes('admin') && user?.availablePortals?.includes('vendor')) {
      return '/select-portal';
    }
    if (user?.role === 'admin') return '/admin/stores';
    if (user?.role === 'marketing' || user?.role === 'admin_staff') return '/admin/analytics';
    if (user?.role === 'vendor') return '/vendor';
    return '/login';
  },
}));

vi.mock('@/stores/auth.store', () => ({
  useAuthStore: (selector: (s: { hasHydrated: boolean }) => unknown) =>
    selector({ hasHydrated: mockAuthState.hasHydrated }),
}));

describe('HomePage', () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockAuthState.hasHydrated = false;
    mockAuthState.isAuthenticated = false;
    mockAuthState.user = null;
    mockHasClientSession.value = false;
  });

  it('waits for auth hydration before redirecting to /login', () => {
    render(<HomePage />);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('redirects unauthenticated hydrated users to /login', () => {
    mockAuthState.hasHydrated = true;
    render(<HomePage />);
    expect(mockReplace).toHaveBeenCalledWith('/login');
  });

  it('redirects authenticated hydrated users to their dashboard path', () => {
    mockAuthState.hasHydrated = true;
    mockAuthState.isAuthenticated = true;
    mockAuthState.user = { role: 'admin_staff' };
    mockHasClientSession.value = true;
    render(<HomePage />);
    expect(mockReplace).toHaveBeenCalledWith('/admin/analytics');
  });
});
