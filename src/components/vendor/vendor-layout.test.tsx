import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildVendorNavSections, VendorLayout } from './vendor-layout';

vi.mock('next/navigation', () => ({
  usePathname: () => '/vendor/stores',
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({
    prefetchQuery: vi.fn(),
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: vi.fn(),
  useLogout: vi.fn(),
  useSwitchPortal: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useDashboardActivity', () => ({
  useDashboardActivity: vi.fn(),
}));

vi.mock('@/hooks/useMyStores', () => ({
  useMyStores: vi.fn(),
}));

vi.mock('@/hooks/useMembershipRole', () => ({
  useIsStoreOwner: vi.fn(),
  useIsStoreManager: vi.fn(() => ({ isManager: false, isLoading: false })),
  useIsStoreDeveloper: vi.fn(),
  useCanManageStoreApi: vi.fn(),
}));

vi.mock('@/hooks/useVendorStoreId', () => ({
  useVendorStoreId: vi.fn(),
}));

vi.mock('@/hooks/useStoreAnalytics', () => ({
  useStoreAnalytics: vi.fn(),
}));

vi.mock('@/hooks/useTeam', () => ({
  useMyPendingStoreInvitations: vi.fn(),
}));

vi.mock('@/hooks/useAdminTeam', () => ({
  useMyPendingAdminInvitations: () => ({ data: [] }),
}));

vi.mock('@/hooks/useStoreRequests', () => ({
  useMyStoreRequests: vi.fn(),
}));

vi.mock('@/hooks/usePermissions', () => ({
  useStorePermissions: vi.fn(() => ({
    hasPermission: () => true,
    isStoreOwner: true,
    isLoading: false,
  })),
}));

vi.mock('@/hooks/useTheme', () => ({
  useTheme: vi.fn(),
}));

vi.mock('@/hooks/useStoreSettings', () => ({
  useMyStore: vi.fn(() => ({ data: undefined })),
}));

vi.mock('@/hooks/useShipping', () => ({
  useMyStoreShippingOptions: vi.fn(() => ({ data: [] })),
}));

vi.mock('@/hooks/useVendorProducts', () => ({
  useVendorProducts: vi.fn(() => ({ data: { items: [] } })),
  useVendorPublishedProductProbe: vi.fn(() => ({ data: [] })),
}));

const authGuardState = vi.hoisted(() => ({ renderChildren: true }));

vi.mock('@/components/auth-guard', () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) =>
    authGuardState.renderChildren ? <>{children}</> : <div data-testid="auth-blocked" />,
}));

vi.mock('@/components/vendor/vendor-store-guard', () => ({
  VendorStoreGuard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/vendor/active-store-display', () => ({
  ActiveStoreDisplay: () => <div data-testid="active-store-display" />,
}));

vi.mock('@/components/vendor/suspended-store-banner', () => ({
  SuspendedStoreBanner: () => null,
}));

vi.mock('@/components/vendor/email-verification-banner', () => ({
  EmailVerificationBanner: () => <div data-testid="email-verification-banner">banner</div>,
}));

vi.mock('@/lib/react-query/prefetch-dashboard-nav', () => ({
  createDashboardNavPrefetchHandlers: () => ({
    onMouseEnter: vi.fn(),
    onFocus: vi.fn(),
  }),
}));

import { useCurrentUser, useLogout } from '@/hooks/useAuth';
import { useMyStores } from '@/hooks/useMyStores';
import {
  useCanManageStoreApi,
  useIsStoreDeveloper,
  useIsStoreOwner,
} from '@/hooks/useMembershipRole';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { useMyStoreRequests } from '@/hooks/useStoreRequests';
import { useMyPendingStoreInvitations } from '@/hooks/useTeam';
import { useTheme } from '@/hooks/useTheme';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';

const mockedUseCurrentUser = vi.mocked(useCurrentUser);
const mockedUseLogout = vi.mocked(useLogout);
const mockedUseMyStores = vi.mocked(useMyStores);
const mockedUseIsStoreOwner = vi.mocked(useIsStoreOwner);
const mockedUseIsStoreDeveloper = vi.mocked(useIsStoreDeveloper);
const mockedUseCanManageStoreApi = vi.mocked(useCanManageStoreApi);
const mockedUseTheme = vi.mocked(useTheme);
const mockedUseVendorStoreId = vi.mocked(useVendorStoreId);
const mockedUseStoreAnalytics = vi.mocked(useStoreAnalytics);
const mockedUseMyPendingStoreInvitations = vi.mocked(useMyPendingStoreInvitations);
const mockedUseMyStoreRequests = vi.mocked(useMyStoreRequests);

function setupMocks({
  stores = [],
  isStoresLoading = false,
  isOwner = false,
  isDeveloper = false,
  canManageApi = false,
  pendingInvitations = [],
  storeRequests = [],
}: {
  stores?: unknown[];
  isStoresLoading?: boolean;
  isOwner?: boolean;
  isDeveloper?: boolean;
  canManageApi?: boolean;
  pendingInvitations?: unknown[];
  storeRequests?: unknown[];
} = {}) {
  mockedUseLogout.mockReturnValue(vi.fn());
  mockedUseTheme.mockReturnValue({
    theme: 'light',
    mounted: true,
    toggleTheme: vi.fn(),
    isDark: false,
    setTheme: vi.fn(),
    systemTheme: 'light',
    storedTheme: null,
  });
  mockedUseCurrentUser.mockReturnValue({
    user: {
      id: '1',
      email: 'vendor@sopet.org',
      fullName: 'Vendor User',
      role: 'vendor',
    },
    isAuthenticated: true,
  });
  mockedUseMyStores.mockReturnValue({
    data: stores,
    isLoading: isStoresLoading,
  } as ReturnType<typeof useMyStores>);
  mockedUseIsStoreOwner.mockReturnValue({
    isOwner,
    membershipRole: isOwner ? 'owner' : undefined,
    isLoading: false,
  });
  mockedUseIsStoreDeveloper.mockReturnValue({
    isDeveloper,
    membershipRole: isDeveloper ? 'developer' : undefined,
    isLoading: false,
  });
  mockedUseCanManageStoreApi.mockReturnValue({
    canManageApi,
    membershipRole: canManageApi ? 'manager' : undefined,
    isLoading: false,
  });
  mockedUseVendorStoreId.mockReturnValue('store-1');
  mockedUseStoreAnalytics.mockReturnValue({
    data: undefined,
  } as ReturnType<typeof useStoreAnalytics>);
  mockedUseMyPendingStoreInvitations.mockReturnValue({
    data: pendingInvitations,
  } as ReturnType<typeof useMyPendingStoreInvitations>);
  mockedUseMyStoreRequests.mockReturnValue({
    data: storeRequests,
  } as ReturnType<typeof useMyStoreRequests>);
}

describe('buildVendorNavSections', () => {
  it('returns เริ่มต้นตั้งค่าร้าน, ร้านค้าของฉัน, คำเชิญ / คำขอ, การแจ้งเตือน, and ตั้งค่า when vendor has no stores', () => {
    const sections = buildVendorNavSections({
      hasStores: false,
      isOwner: false,
      canManageApi: false,
    });

    expect(sections).toHaveLength(2);
    expect(sections[0].title).toBe('ร้านค้า');
    expect(sections[0].items).toEqual([
      expect.objectContaining({ href: '/vendor/onboarding', label: 'เริ่มต้นตั้งค่าร้าน' }),
      expect.objectContaining({ href: '/vendor/stores', label: 'ร้านค้าของฉัน' }),
      expect.objectContaining({ href: '/vendor/requests', label: 'คำเชิญ / คำขอ' }),
    ]);
    expect(sections[1].title).toBe('บัญชี');
    expect(sections[1].items).toEqual([
      expect.objectContaining({ href: '/vendor/notifications', label: 'การแจ้งเตือน' }),
      expect.objectContaining({ href: '/vendor/profile', label: 'โปรไฟล์' }),
      expect.objectContaining({ href: '/vendor/settings', label: 'ตั้งค่าร้านค้า' }),
      expect.objectContaining({ href: '/guide/vendor', label: 'คู่มือการใช้งาน' }),
    ]);
  });

  it('includes pending request badge on คำเชิญ / คำขอ', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: true,
      canManageApi: true,
      pendingRequestCount: 3,
    });

    const requestItem = sections
      .flatMap((section) => section.items)
      .find((item) => item.href === '/vendor/requests');

    expect(requestItem?.badge).toBe(3);
  });

  it('includes payout nav for store owners', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: true,
      canManageApi: false,
    });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).toContain('รับเงิน');
  });

  it('omits payout nav for non-owners', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: false,
      canManageApi: false,
    });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).not.toContain('รับเงิน');
  });

  it('returns developer nav with API and read-only sales links', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: false,
      isDeveloper: true,
      canManageApi: true,
    });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).toContain('สินค้า');
    expect(labels).toContain('คำสั่งซื้อ');
    expect(labels).toContain('API');
    expect(labels).not.toContain('โปรโมชัน');
    expect(labels).not.toContain('ทีมงาน');
  });

  it('returns full nav when vendor has stores', () => {
    const sections = buildVendorNavSections({ hasStores: true, isOwner: true, canManageApi: true });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).toContain('แดชบอร์ด');
    expect(labels).toContain('ร้านค้าของฉัน');
    expect(labels).toContain('คำเชิญ / คำขอ');
    expect(labels).toContain('คำสั่งซื้อ');
    expect(labels).toContain('สินค้า');
    expect(labels).toContain('ลูกค้า');
    expect(labels).toContain('รีวิว');
    expect(labels).toContain('โปรโมชัน');
    expect(labels).toContain('ทีมงาน');
    expect(labels).toContain('API');
    expect(labels).toContain('การแจ้งเตือน');
    expect(labels).toContain('ตั้งค่าร้านค้า');
    expect(labels).toContain('คู่มือการใช้งาน');
  });

  it('includes ทัวร์แนะนำ link to tours hub when showToursLink is provided', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: false,
      canManageApi: false,
      showToursLink: true,
    });

    const tours = sections
      .flatMap((section) => section.items)
      .find((item) => item.label === 'ทัวร์แนะนำ');
    expect(tours?.href).toBe('/vendor/tours');
    expect(tours?.onClick).toBeUndefined();
  });

  it('hides operational nav when active store is suspended', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: true,
      canManageApi: true,
      isSuspended: true,
      pendingRequestCount: 2,
    });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).toEqual([
      'เริ่มต้นตั้งค่าร้าน',
      'ร้านค้าของฉัน',
      'คำเชิญ / คำขอ',
      'การแจ้งเตือน',
      'โปรไฟล์',
      'ตั้งค่าร้านค้า',
      'คู่มือการใช้งาน',
    ]);
    expect(sections[0].items.find((item) => item.href === '/vendor/requests')?.badge).toBe(2);
  });

  it('omits team and API sections for non-owner non-manager members', () => {
    const sections = buildVendorNavSections({
      hasStores: true,
      isOwner: false,
      canManageApi: false,
    });

    const labels = sections.flatMap((section) => section.items.map((item) => item.label));
    expect(labels).not.toContain('ทีมงาน');
    expect(labels).not.toContain('API');
  });
});

describe('VendorLayout sidebar nav', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authGuardState.renderChildren = true;
  });

  it('does not fetch vendor dashboard data until AuthGuard authorizes', () => {
    authGuardState.renderChildren = false;
    setupMocks();

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByTestId('auth-blocked')).toBeInTheDocument();
    expect(mockedUseMyStores).not.toHaveBeenCalled();
    expect(mockedUseStoreAnalytics).not.toHaveBeenCalled();
    expect(mockedUseMyPendingStoreInvitations).not.toHaveBeenCalled();
  });

  it('shows full nav while stores are loading', () => {
    setupMocks({ isStoresLoading: true });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByRole('link', { name: 'แดชบอร์ด' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'คำสั่งซื้อ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ตั้งค่าร้านค้า' })).toBeInTheDocument();
  });

  it('shows limited nav when vendor has no stores', () => {
    setupMocks({ stores: [] });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByRole('link', { name: 'เริ่มต้นตั้งค่าร้าน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ร้านค้าของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'คำเชิญ / คำขอ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'การแจ้งเตือน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ตั้งค่าร้านค้า' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'แดชบอร์ด' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'คำสั่งซื้อ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'โปรโมชัน' })).not.toBeInTheDocument();
  });

  it('shows email verification banner in vendor shell', () => {
    setupMocks({ stores: [] });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByTestId('email-verification-banner')).toBeInTheDocument();
  });

  it('shows full nav when vendor has stores', () => {
    setupMocks({
      stores: [{ store: { id: 'store-1', name: 'Test Store' }, membershipRole: 'owner' }],
      isOwner: true,
      canManageApi: true,
    });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByRole('link', { name: 'แดชบอร์ด' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ร้านค้าของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'คำเชิญ / คำขอ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'คำสั่งซื้อ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'สินค้า' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'รับเงิน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ตั้งค่าร้านค้า' })).toBeInTheDocument();
  });

  it('shows limited nav when active store is suspended', () => {
    setupMocks({
      stores: [
        {
          store: { id: 'store-1', name: 'Suspended Store', status: 'suspended' },
          membershipRole: 'owner',
        },
      ],
      isOwner: true,
      canManageApi: true,
    });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByRole('link', { name: 'ร้านค้าของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'คำเชิญ / คำขอ' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'การแจ้งเตือน' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ตั้งค่าร้านค้า' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'แดชบอร์ด' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'คำสั่งซื้อ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'สินค้า' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'โปรโมชัน' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'ทีมงาน' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'API' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'รับเงิน' })).not.toBeInTheDocument();
  });

  it('shows badge count for pending invitations and store requests', () => {
    setupMocks({
      stores: [{ store: { id: 'store-1', name: 'Test Store' }, membershipRole: 'owner' }],
      isOwner: true,
      canManageApi: true,
      pendingInvitations: [{ id: 'inv-1' }],
      storeRequests: [
        { id: 'req-1', status: 'pending' },
        { id: 'req-2', status: 'approved' },
      ],
    });

    render(
      <VendorLayout>
        <div>content</div>
      </VendorLayout>,
    );

    expect(screen.getByRole('link', { name: /คำเชิญ \/ คำขอ/ })).toHaveTextContent('2');
  });
});
