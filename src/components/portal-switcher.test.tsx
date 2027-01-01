import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PortalSwitcher } from './portal-switcher';

const assign = vi.fn();
const useCurrentUser = vi.fn();
const switchPortal = { mutateAsync: vi.fn(), isPending: false };

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => useCurrentUser(),
  useSwitchPortal: () => switchPortal,
  getDashboardPath: (role?: string) => {
    if (role === 'admin') return '/admin/stores';
    if (role === 'admin_staff') return '/admin/analytics';
    if (role === 'vendor') return '/vendor';
    return '/login';
  },
}));

describe('PortalSwitcher', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { assign },
    });
  });

  it('renders nothing for single-portal users', () => {
    useCurrentUser.mockReturnValue({
      user: {
        id: 'u1',
        email: 'vendor@sopet.org',
        fullName: 'Vendor',
        role: 'vendor',
        availablePortals: ['vendor'],
      },
    });

    const { container } = render(<PortalSwitcher />);
    expect(container.firstChild).toBeNull();
  });

  it('switches from admin to vendor in expanded mode', async () => {
    useCurrentUser.mockReturnValue({
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual',
        role: 'admin',
        availablePortals: ['admin', 'vendor'],
      },
    });
    switchPortal.mutateAsync.mockResolvedValue({
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual',
        role: 'vendor',
        availablePortals: ['admin', 'vendor'],
      },
    });

    render(<PortalSwitcher />);

    expect(screen.getByRole('button', { name: 'ผู้ดูแลระบบ' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'ผู้ขาย' }));

    await waitFor(() => {
      expect(switchPortal.mutateAsync).toHaveBeenCalledWith({ portal: 'vendor' });
      expect(assign).toHaveBeenCalledWith('/vendor');
    });
  });

  it('renders compact switch button in collapsed mode', async () => {
    useCurrentUser.mockReturnValue({
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual',
        role: 'vendor',
        availablePortals: ['admin', 'vendor'],
      },
    });
    switchPortal.mutateAsync.mockResolvedValue({
      user: {
        id: 'u2',
        email: 'dual@sopet.org',
        fullName: 'Dual',
        role: 'admin',
        availablePortals: ['admin', 'vendor'],
      },
    });

    render(<PortalSwitcher collapsed />);

    fireEvent.click(screen.getByRole('button', { name: 'สลับไปพอร์ทัลผู้ดูแลระบบ' }));

    await waitFor(() => {
      expect(switchPortal.mutateAsync).toHaveBeenCalledWith({ portal: 'admin' });
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
  });
});
