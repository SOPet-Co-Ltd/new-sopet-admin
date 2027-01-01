'use client';

import {
  HiBanknotes,
  HiBell,
  HiBookOpen,
  HiBuildingStorefront,
  HiCodeBracket,
  HiCog6Tooth,
  HiCube,
  HiHome,
  HiInboxArrowDown,
  HiMegaphone,
  HiQuestionMarkCircle,
  HiRocketLaunch,
  HiShoppingBag,
  HiStar,
  HiTicket,
  HiUserCircle,
  HiUserGroup,
  HiUsers,
} from 'react-icons/hi2';
import { useCallback, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardShell, type DashboardNavSection } from '@/components/dashboard-shell';
import { ActiveStoreDisplay } from '@/components/vendor/active-store-display';
import { EmailVerificationBanner } from '@/components/vendor/email-verification-banner';
import { ProductTourProvider } from '@/components/vendor/product-tour/product-tour-provider';
import { SuspendedStoreBanner } from '@/components/vendor/suspended-store-banner';
import { VendorStoreGuard } from '@/components/vendor/vendor-store-guard';
import {
  useCanManageStoreApi,
  useIsStoreDeveloper,
  useIsStoreOwner,
} from '@/hooks/useMembershipRole';
import { useMyStores } from '@/hooks/useMyStores';
import { useMyStoreRequests } from '@/hooks/useStoreRequests';
import { useStoreAnalytics } from '@/hooks/useStoreAnalytics';
import { useMyPendingAdminInvitations } from '@/hooks/useAdminTeam';
import { useCurrentUser } from '@/hooks/useAuth';
import { useMyPendingStoreInvitations } from '@/hooks/useTeam';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';
import { isPublicErrorsMessagePath } from '@/lib/auth/proxy-auth';
import { vendorHasStores } from '@/lib/vendor/vendor-store-access';
import { VENDOR_NAV_PERMISSIONS, filterNavByPermissions } from '@/lib/auth/permission-nav';
import { useStorePermissions } from '@/hooks/usePermissions';

const primarySection = (pendingOrderCount?: number): DashboardNavSection => ({
  title: 'หลัก',
  items: [
    { href: '/vendor', label: 'แดชบอร์ด', exact: true, icon: HiHome, tourId: 'nav-dashboard' },
    {
      href: '/vendor/orders?queue=action',
      label: 'คำสั่งซื้อ',
      icon: HiShoppingBag,
      badge: pendingOrderCount,
      tourId: 'nav-orders',
    },
    { href: '/vendor/products', label: 'สินค้า', icon: HiCube, tourId: 'nav-products' },
    { href: '/vendor/customers', label: 'ลูกค้า', icon: HiUsers, tourId: 'nav-customers' },
  ],
});

const marketingAndReviewsSection: DashboardNavSection = {
  title: 'การตลาดและบริการ',
  items: [
    { href: '/vendor/promotions', label: 'โปรโมชัน', icon: HiTicket, tourId: 'nav-promotions' },
    { href: '/vendor/campaigns', label: 'แคมเปญ', icon: HiMegaphone, tourId: 'nav-campaigns' },
    { href: '/vendor/reviews', label: 'รีวิว', icon: HiStar, tourId: 'nav-reviews' },
  ],
};

const storeManageSection = ({
  isOwner,
  canViewTeam,
  canManageApi,
  canViewPayout,
  pendingRequestCount,
}: {
  isOwner: boolean;
  canViewTeam: boolean;
  canManageApi: boolean;
  canViewPayout: boolean;
  pendingRequestCount?: number;
}): DashboardNavSection => ({
  title: 'จัดการร้าน',
  items: [
    {
      href: '/vendor/stores',
      label: 'ร้านค้าของฉัน',
      icon: HiBuildingStorefront,
      tourId: 'nav-stores',
    },
    {
      href: '/vendor/requests',
      label: 'คำเชิญ / คำขอ',
      icon: HiInboxArrowDown,
      badge: pendingRequestCount,
      tourId: 'nav-requests',
    },
    ...(isOwner || canViewTeam
      ? [{ href: '/vendor/team', label: 'ทีมงาน', icon: HiUserGroup, tourId: 'nav-team' }]
      : []),
    ...(canManageApi
      ? [{ href: '/vendor/api', label: 'API', icon: HiCodeBracket, tourId: 'nav-api' }]
      : []),
    ...(isOwner || canViewPayout
      ? [
          {
            href: '/vendor/settings?tab=payout',
            label: 'รับเงิน',
            icon: HiBanknotes,
            tourId: 'nav-payout',
          },
        ]
      : []),
  ],
});

const accountSection = (showToursLink?: boolean): DashboardNavSection => ({
  title: 'บัญชี',
  items: [
    {
      href: '/vendor/notifications',
      label: 'การแจ้งเตือน',
      icon: HiBell,
      tourId: 'nav-notifications',
    },
    { href: '/vendor/profile', label: 'โปรไฟล์', icon: HiUserCircle, tourId: 'nav-profile' },
    {
      href: '/vendor/settings',
      label: 'ตั้งค่าร้านค้า',
      icon: HiCog6Tooth,
      tourId: 'nav-settings',
    },
    { href: '/guide/vendor', label: 'คู่มือการใช้งาน', icon: HiBookOpen, tourId: 'nav-help' },
    ...(showToursLink
      ? [
          {
            href: '/vendor/tours',
            label: 'ทัวร์แนะนำ',
            icon: HiQuestionMarkCircle,
          },
        ]
      : []),
  ],
});

const noStoresNavSection = (pendingRequestCount?: number): DashboardNavSection => ({
  title: 'ร้านค้า',
  items: [
    { href: '/vendor/onboarding', label: 'เริ่มต้นตั้งค่าร้าน', icon: HiRocketLaunch },
    { href: '/vendor/stores', label: 'ร้านค้าของฉัน', icon: HiBuildingStorefront },
    {
      href: '/vendor/requests',
      label: 'คำเชิญ / คำขอ',
      icon: HiInboxArrowDown,
      badge: pendingRequestCount,
    },
  ],
});

/**
 * Suspended stores hide ops blocked by StoreStatusGuard.
 * Notifications stay reachable so enter-hold / resume cards remain visible (UI Spec TBD-05).
 */
const suspendedAccountSection: DashboardNavSection = {
  title: 'บัญชี',
  items: [
    { href: '/vendor/notifications', label: 'การแจ้งเตือน', icon: HiBell },
    { href: '/vendor/profile', label: 'โปรไฟล์', icon: HiUserCircle },
    { href: '/vendor/settings', label: 'ตั้งค่าร้านค้า', icon: HiCog6Tooth },
    { href: '/guide/vendor', label: 'คู่มือการใช้งาน', icon: HiBookOpen },
  ],
};

const developerPrimarySection = (pendingOrderCount?: number): DashboardNavSection => ({
  title: 'หลัก',
  items: [
    { href: '/vendor', label: 'แดชบอร์ด', exact: true, icon: HiHome, tourId: 'nav-dashboard' },
    { href: '/vendor/products', label: 'สินค้า', icon: HiCube, tourId: 'nav-products' },
    {
      href: '/vendor/orders?queue=action',
      label: 'คำสั่งซื้อ',
      icon: HiShoppingBag,
      badge: pendingOrderCount,
      tourId: 'nav-orders',
    },
  ],
});

export function buildVendorNavSections({
  hasStores,
  isOwner,
  isDeveloper = false,
  canManageApi = false,
  canViewTeam = false,
  canViewPayout = false,
  isSuspended = false,
  pendingOrderCount,
  pendingRequestCount,
  showToursLink,
}: {
  hasStores: boolean;
  isOwner: boolean;
  isDeveloper?: boolean;
  canManageApi?: boolean;
  canViewTeam?: boolean;
  canViewPayout?: boolean;
  isSuspended?: boolean;
  pendingOrderCount?: number;
  pendingRequestCount?: number;
  showToursLink?: boolean;
}): DashboardNavSection[] {
  if (!hasStores) {
    return [noStoresNavSection(pendingRequestCount), accountSection(false)];
  }

  if (isSuspended) {
    return [noStoresNavSection(pendingRequestCount), suspendedAccountSection];
  }

  if (isDeveloper) {
    return [
      developerPrimarySection(pendingOrderCount),
      storeManageSection({
        isOwner: false,
        canViewTeam: false,
        canManageApi,
        canViewPayout,
        pendingRequestCount,
      }),
      accountSection(showToursLink),
    ];
  }

  return [
    primarySection(pendingOrderCount),
    marketingAndReviewsSection,
    storeManageSection({
      isOwner,
      canViewTeam,
      canManageApi,
      canViewPayout,
      pendingRequestCount,
    }),
    accountSection(showToursLink),
  ];
}

export function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isPublicErrorsMessagePath(pathname)) {
    return <>{children}</>;
  }
  return <VendorDashboardLayout>{children}</VendorDashboardLayout>;
}

function VendorDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard requiredRole="vendor">
      <VendorDashboardShell>{children}</VendorDashboardShell>
    </AuthGuard>
  );
}

function VendorDashboardShell({ children }: { children: React.ReactNode }) {
  const { data: stores = [], isLoading: isStoresLoading } = useMyStores();
  const storeId = useVendorStoreId();
  const activeStore = stores.find((entry) => entry.store.id === storeId);
  const isSuspended = activeStore?.store.status === 'suspended';
  const hasStores = vendorHasStores(stores);

  const [forceMobileNavOpen, setForceMobileNavOpen] = useState(false);

  const handleMobileNavForTour = useCallback((open: boolean) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    setForceMobileNavOpen(open && isMobile);
  }, []);

  return (
    <ProductTourProvider
      hasStores={!isStoresLoading && hasStores}
      isSuspended={!isStoresLoading && isSuspended}
      onMobileNavOpenChange={handleMobileNavForTour}
    >
      <VendorDashboardShellInner forceMobileNavOpen={forceMobileNavOpen}>
        {children}
      </VendorDashboardShellInner>
    </ProductTourProvider>
  );
}

function VendorDashboardShellInner({
  children,
  forceMobileNavOpen,
}: {
  children: React.ReactNode;
  forceMobileNavOpen: boolean;
}) {
  const { user } = useCurrentUser();
  const { data: stores = [], isLoading: isStoresLoading } = useMyStores();
  const storeId = useVendorStoreId();
  const { data: analytics } = useStoreAnalytics(storeId);
  const { data: pendingInvitations = [] } = useMyPendingStoreInvitations();
  const needsAdminAccess = !user?.availablePortals?.includes('admin');
  const { data: pendingAdminInvitations = [] } = useMyPendingAdminInvitations(needsAdminAccess);
  const { data: storeRequests = [] } = useMyStoreRequests();
  const { isOwner } = useIsStoreOwner();
  const { isDeveloper } = useIsStoreDeveloper();
  const { canManageApi } = useCanManageStoreApi();
  const { hasPermission, isStoreOwner } = useStorePermissions();

  const hasStores = vendorHasStores(stores);
  const activeStore = stores.find((entry) => entry.store.id === storeId);
  const isSuspended = activeStore?.store.status === 'suspended';
  const pendingStoreRequestCount = storeRequests.filter(
    (request) => request.status === 'pending',
  ).length;
  const pendingRequestCount =
    pendingInvitations.length + pendingAdminInvitations.length + pendingStoreRequestCount;

  const navSections = filterNavByPermissions(
    buildVendorNavSections({
      hasStores: isStoresLoading || hasStores,
      isOwner,
      isDeveloper,
      canManageApi,
      canViewTeam: isOwner || hasPermission('vendor.team.read'),
      canViewPayout: isOwner || hasPermission('vendor.settings.payout.read'),
      isSuspended: !isStoresLoading && isSuspended,
      pendingOrderCount: isSuspended ? undefined : analytics?.pendingOrders,
      pendingRequestCount: pendingRequestCount > 0 ? pendingRequestCount : undefined,
      showToursLink: !isStoresLoading && hasStores && !isSuspended,
    }),
    VENDOR_NAV_PERMISSIONS,
    hasPermission,
    isStoreOwner || isOwner,
  );

  const header = (
    <div className="mt-4 rounded-lg bg-surface p-3">
      <ActiveStoreDisplay />
    </div>
  );

  return (
    <DashboardShell
      brandHref="/vendor"
      brandLabel="ผู้ขาย"
      navSections={navSections}
      header={header}
      forceMobileNavOpen={forceMobileNavOpen}
    >
      <EmailVerificationBanner />
      <SuspendedStoreBanner />
      <VendorStoreGuard>{children}</VendorStoreGuard>
    </DashboardShell>
  );
}
