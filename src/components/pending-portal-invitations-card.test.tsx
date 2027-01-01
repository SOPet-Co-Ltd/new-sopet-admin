import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PendingPortalInvitationsCard } from './pending-portal-invitations-card';

const push = vi.fn();
const show = vi.fn();
const useMyPendingAdminInvitations = vi.fn();
const useMyPendingVendorInvitations = vi.fn();
const useMyPendingStoreInvitations = vi.fn();
const acceptAdmin = { mutateAsync: vi.fn() };
const acceptVendor = { mutateAsync: vi.fn() };
const acceptStore = { mutateAsync: vi.fn() };
const declineStore = { mutateAsync: vi.fn() };
const switchPortal = { mutateAsync: vi.fn() };

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

vi.mock('@/components/ui/toast', () => ({
  useToast: () => ({ show }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => ({ user: { id: 'u1', email: 'test@sopet.org', role: 'vendor' } }),
  useSwitchPortal: () => switchPortal,
  getDashboardPath: (role?: string) => {
    if (role === 'admin') return '/admin/stores';
    if (role === 'admin_staff') return '/admin/analytics';
    return '/vendor';
  },
}));

vi.mock('@/hooks/useAdminTeam', () => ({
  useMyPendingAdminInvitations: () => useMyPendingAdminInvitations(),
  useAcceptAdminInvitationAsExistingUser: () => acceptAdmin,
}));

vi.mock('@/hooks/useVendorInvitations', () => ({
  useMyPendingVendorInvitations: () => useMyPendingVendorInvitations(),
  useAcceptVendorInvitationAsExistingUser: () => acceptVendor,
}));

vi.mock('@/hooks/useTeam', () => ({
  useMyPendingStoreInvitations: () => useMyPendingStoreInvitations(),
  useAcceptStoreInvitation: () => acceptStore,
  useDeclineStoreInvitation: () => declineStore,
}));

describe('PendingPortalInvitationsCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMyPendingAdminInvitations.mockReturnValue({ data: [], isLoading: false, error: null });
    useMyPendingVendorInvitations.mockReturnValue({ data: [], isLoading: false, error: null });
    useMyPendingStoreInvitations.mockReturnValue({ data: [], isLoading: false, error: null });
  });

  it('returns null when hideWhenEmpty is true and there are no invitations', () => {
    const { container } = render(<PendingPortalInvitationsCard hideWhenEmpty />);
    expect(container.firstChild).toBeNull();
  });

  it('renders pending admin, vendor, and store invitations', () => {
    useMyPendingAdminInvitations.mockReturnValue({
      data: [
        {
          id: 'a1',
          email: 'test@sopet.org',
          role: 'admin',
          token: 'admin-tok',
          expiresAt: '2027-01-10T00:00:00.000Z',
        },
      ],
      isLoading: false,
      error: null,
    });
    useMyPendingVendorInvitations.mockReturnValue({
      data: [
        {
          id: 'v1',
          email: 'test@sopet.org',
          status: 'pending',
          token: 'vendor-tok',
          expiresAt: '2027-01-10T00:00:00.000Z',
        },
      ],
      isLoading: false,
      error: null,
    });
    useMyPendingStoreInvitations.mockReturnValue({
      data: [
        {
          id: 's1',
          storeId: 'store-1',
          storeName: 'Paws Shop',
          email: 'test@sopet.org',
          role: 'manager',
          token: 'store-tok',
          expiresAt: '2027-01-10T00:00:00.000Z',
        },
      ],
      isLoading: false,
      error: null,
    });

    render(<PendingPortalInvitationsCard includeStoreInvitations />);

    expect(screen.getByText('คำเชิญเป็นผู้ดูแลระบบ')).toBeInTheDocument();
    expect(screen.getByText('คำเชิญเข้าร่วมเป็นผู้ขาย')).toBeInTheDocument();
    expect(screen.getByText('คำเชิญเข้าร่วมร้าน Paws Shop')).toBeInTheDocument();
  });

  it('accepts an admin invitation and navigates to the admin dashboard', async () => {
    useMyPendingAdminInvitations.mockReturnValue({
      data: [
        {
          id: 'a1',
          email: 'test@sopet.org',
          role: 'admin',
          token: 'admin-tok',
          expiresAt: '2027-01-10T00:00:00.000Z',
        },
      ],
      isLoading: false,
      error: null,
    });
    acceptAdmin.mutateAsync.mockResolvedValue({
      user: { id: 'u1', email: 'test@sopet.org', role: 'admin' },
    });

    render(<PendingPortalInvitationsCard />);

    fireEvent.click(screen.getByRole('button', { name: 'ตอบรับ' }));

    await waitFor(() => {
      expect(acceptAdmin.mutateAsync).toHaveBeenCalledWith('admin-tok');
      expect(push).toHaveBeenCalledWith('/admin/stores');
    });
  });

  it('accepts a vendor invitation and navigates to /vendor', async () => {
    useMyPendingVendorInvitations.mockReturnValue({
      data: [
        {
          id: 'v1',
          email: 'test@sopet.org',
          status: 'pending',
          token: 'vendor-tok',
          expiresAt: '2027-01-10T00:00:00.000Z',
        },
      ],
      isLoading: false,
      error: null,
    });
    acceptVendor.mutateAsync.mockResolvedValue({
      user: { id: 'u1', email: 'test@sopet.org', role: 'vendor' },
    });

    render(<PendingPortalInvitationsCard />);

    fireEvent.click(screen.getByRole('button', { name: 'ตอบรับ' }));

    await waitFor(() => {
      expect(acceptVendor.mutateAsync).toHaveBeenCalledWith('vendor-tok');
      expect(push).toHaveBeenCalledWith('/vendor');
    });
  });
});
