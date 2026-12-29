import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MarketingAdminRouteGuard } from '@/components/marketing-admin-route-guard';

const mockReplace = vi.fn();
const mockPathname = vi.hoisted(() => ({ value: '/admin/analytics' }));
const mockUser = vi.hoisted(() => ({
  value: { id: 'u1', email: 'staff@sopet.org', fullName: 'Staff', role: 'admin_staff' as string },
}));
const mockPermissions = vi.hoisted(() => ({
  value: {
    hasPermission: (() => false) as (id: string) => boolean,
    isOwner: false,
    isLoading: false,
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname.value,
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => ({ user: mockUser.value }),
}));

vi.mock('@/hooks/usePermissions', () => ({
  useAdminPermissions: () => mockPermissions.value,
}));

describe('MarketingAdminRouteGuard', () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockPathname.value = '/admin/analytics';
    mockUser.value = {
      id: 'u1',
      email: 'staff@sopet.org',
      fullName: 'Staff',
      role: 'admin_staff',
    };
    mockPermissions.value = {
      hasPermission: () => false,
      isOwner: false,
      isLoading: false,
    };
  });

  it('redirects admin_staff without analytics permission to first allowed route instead of looping', async () => {
    mockPermissions.value = {
      hasPermission: (id) => id === 'admin.orders.read',
      isOwner: false,
      isLoading: false,
    };

    render(
      <MarketingAdminRouteGuard>
        <div>Analytics Content</div>
      </MarketingAdminRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/admin/orders');
    });
    expect(mockReplace).not.toHaveBeenCalledWith('/admin/analytics');
  });

  it('redirects admin_staff with no nav permissions to /admin/profile', async () => {
    render(
      <MarketingAdminRouteGuard>
        <div>Analytics Content</div>
      </MarketingAdminRouteGuard>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/admin/profile');
    });
  });

  it('renders children when admin_staff has permission for current route', () => {
    mockPermissions.value = {
      hasPermission: (id) => id === 'admin.analytics.read',
      isOwner: false,
      isLoading: false,
    };

    render(
      <MarketingAdminRouteGuard>
        <div>Analytics Content</div>
      </MarketingAdminRouteGuard>,
    );

    expect(screen.getByText('Analytics Content')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
