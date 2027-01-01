import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SelectPortalPage from './page';

const replace = vi.fn();
const assign = vi.fn();
const logout = vi.fn();
const hasClientSession = vi.fn(() => true);
const useCurrentUser = vi.fn();
const switchPortal = { mutateAsync: vi.fn(), isPending: false };

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}));

vi.mock('@/lib/api/client', () => ({
  hasClientSession: () => hasClientSession(),
}));

vi.mock('@/stores/auth.store', () => ({
  useAuthStore: (selector: (s: { hasHydrated: boolean }) => unknown) =>
    selector({ hasHydrated: true }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => useCurrentUser(),
  useSwitchPortal: () => switchPortal,
  useLogout: () => logout,
  getDashboardPath: (role?: string) => {
    if (role === 'admin') return '/admin/stores';
    if (role === 'admin_staff') return '/admin/analytics';
    if (role === 'vendor') return '/vendor';
    return '/login';
  },
}));

describe('SelectPortalPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hasClientSession.mockReturnValue(true);
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { assign },
    });
  });

  it('redirects unauthenticated users to /login', () => {
    hasClientSession.mockReturnValue(false);
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });

    render(<SelectPortalPage />);

    expect(replace).toHaveBeenCalledWith('/login');
  });

  it('redirects single-portal users directly to their dashboard', () => {
    useCurrentUser.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: 'u1',
        email: 'admin@sopet.org',
        fullName: 'Admin',
        role: 'admin',
        availablePortals: ['admin'],
      },
    });

    render(<SelectPortalPage />);

    expect(replace).toHaveBeenCalledWith('/admin/stores');
  });

  it('navigates directly when clicking the active portal', async () => {
    useCurrentUser.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual User',
        role: 'admin',
        availablePortals: ['admin', 'vendor'],
      },
    });

    render(<SelectPortalPage />);

    fireEvent.click(screen.getByRole('button', { name: /ผู้ดูแลระบบ/ }));

    await waitFor(() => {
      expect(switchPortal.mutateAsync).not.toHaveBeenCalled();
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
  });

  it('calls switchPortal when selecting the other portal', async () => {
    useCurrentUser.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual User',
        role: 'admin',
        availablePortals: ['admin', 'vendor'],
      },
    });
    switchPortal.mutateAsync.mockResolvedValue({
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual User',
        role: 'vendor',
        availablePortals: ['admin', 'vendor'],
      },
    });

    render(<SelectPortalPage />);

    fireEvent.click(screen.getByRole('button', { name: /^ผู้ขาย/ }));

    await waitFor(() => {
      expect(switchPortal.mutateAsync).toHaveBeenCalledWith({ portal: 'vendor' });
      expect(assign).toHaveBeenCalledWith('/vendor');
    });
  });
});
