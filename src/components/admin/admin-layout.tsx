'use client';

import {
  HiAdjustmentsHorizontal,
  HiArrowPath,
  HiArrowsRightLeft,
  HiBanknotes,
  HiBell,
  HiBookOpen,
  HiBuildingStorefront,
  HiChartBar,
  HiChartBarSquare,
  HiChatBubbleLeftRight,
  HiClipboardDocumentList,
  HiCog6Tooth,
  HiEnvelope,
  HiHashtag,
  HiInboxArrowDown,
  HiNewspaper,
  HiRectangleGroup,
  HiShieldCheck,
  HiShoppingBag,
  HiTag,
  HiTicket,
  HiTruck,
  HiUserCircle,
  HiUserGroup,
  HiUsers,
} from 'react-icons/hi2';
import { usePathname } from 'next/navigation';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardShell, type DashboardNavSection } from '@/components/dashboard-shell';
import { useUnreadCount } from '@/hooks/useNotifications';
import { usePendingStoreRequestIds } from '@/hooks/useStoreRequests';
import { usePendingTaxonomyIds } from '@/hooks/useTaxonomy';
import { usePendingVendorInvitationIds } from '@/hooks/useVendorInvitations';
import { usePendingImportedReviews } from '@/hooks/useAdminReviews';
import { usePendingBankTransferOrders } from '@/hooks/useAdminBankTransfers';
import { usePendingManualPayouts } from '@/hooks/usePayouts';
import { filterAdminNavForRole } from '@/lib/auth/admin-portal-access';
import { ADMIN_NAV_PERMISSIONS, filterNavByPermissions } from '@/lib/auth/permission-nav';
import { useAdminPermissions } from '@/hooks/usePermissions';
import { isPublicErrorsMessagePath } from '@/lib/auth/proxy-auth';
import { MarketingAdminRouteGuard } from '@/components/marketing-admin-route-guard';
import { useCurrentUser } from '@/hooks/useAuth';

export function buildAdminNavSections({
  pendingRequestCount,
  pendingTaxonomyCount,
  pendingImportedReviewCount,
  pendingBankTransferCount,
  pendingManualPayoutCount,
  unreadNotificationCount,
}: {
  pendingRequestCount?: number;
  pendingTaxonomyCount?: number;
  pendingImportedReviewCount?: number;
  pendingBankTransferCount?: number;
  pendingManualPayoutCount?: number;
  unreadNotificationCount?: number;
} = {}): DashboardNavSection[] {
  return [
    {
      title: 'ภาพรวม',
      items: [{ href: '/admin/analytics', label: 'ภาพรวม', icon: HiChartBarSquare }],
    },
    {
      title: 'จัดการ',
      items: [
        { href: '/admin/stores', label: 'ร้านค้า', icon: HiBuildingStorefront },
        { href: '/admin/vendors', label: 'ผู้ขาย', icon: HiUserGroup },
        { href: '/admin/customers', label: 'ลูกค้า', icon: HiUsers },
        { href: '/admin/orders', label: 'คำสั่งซื้อ', icon: HiShoppingBag },
      ],
    },
    {
      title: 'คำขอและการเงิน',
      items: [
        {
          href: '/admin/requests',
          label: 'ศูนย์คำขอ',
          icon: HiInboxArrowDown,
          badge: pendingRequestCount,
        },
        { href: '/admin/reactivation-requests', label: 'เปิดใช้งานร้าน', icon: HiArrowPath },
        {
          href: '/admin/reviews',
          label: 'รีวิวนำเข้า',
          icon: HiChatBubbleLeftRight,
          badge: pendingImportedReviewCount,
        },
        {
          href: '/admin/bank-transfers',
          label: 'ตรวจโอนเงิน',
          icon: HiBanknotes,
          badge: pendingBankTransferCount,
        },
        {
          href: '/admin/manual-payouts',
          label: 'จ่ายเงินร้านค้า',
          icon: HiTicket,
          badge: pendingManualPayoutCount,
        },
      ],
    },
    {
      title: 'แคตตาล็อกและค้นหา',
      items: [
        {
          href: '/admin/taxonomy',
          label: 'หมวดหมู่และแท็ก',
          icon: HiTag,
          badge: pendingTaxonomyCount,
        },
        { href: '/admin/shipping', label: 'การจัดส่ง', icon: HiTruck },
        { href: '/admin/search/synonyms', label: 'ขยายคำค้น', icon: HiArrowsRightLeft },
        { href: '/admin/search/keywords', label: 'ติดคำบนสินค้า', icon: HiHashtag },
        { href: '/admin/search/tuning', label: 'ปรับการจัดอันดับ', icon: HiAdjustmentsHorizontal },
        { href: '/admin/search/analytics', label: 'วิเคราะห์การค้นหา', icon: HiChartBar },
      ],
    },
    {
      title: 'การตลาดและเนื้อหา',
      items: [
        { href: '/admin/promotions', label: 'โปรโมชัน', icon: HiTicket },
        { href: '/admin/marketing/emails', label: 'อีเมลการตลาด', icon: HiEnvelope },
        { href: '/admin/blog', label: 'บทความ', icon: HiNewspaper },
      ],
    },
    {
      title: 'ระบบและตั้งค่า',
      items: [
        { href: '/admin/email/templates', label: 'เทมเพลตอีเมล', icon: HiEnvelope },
        { href: '/admin/email/containers', label: 'คอนเทนเนอร์อีเมล', icon: HiRectangleGroup },
        { href: '/admin/audit-logs', label: 'บันทึกการใช้งาน', icon: HiClipboardDocumentList },
        { href: '/admin/team', label: 'ทีมผู้ดูแล', icon: HiShieldCheck },
        { href: '/admin/settings', label: 'ตั้งค่าแพลตฟอร์ม', icon: HiCog6Tooth },
      ],
    },
    {
      title: 'บัญชีและช่วยเหลือ',
      items: [
        {
          href: '/admin/notifications',
          label: 'การแจ้งเตือน',
          icon: HiBell,
          badge: unreadNotificationCount,
        },
        { href: '/admin/profile', label: 'โปรไฟล์', icon: HiUserCircle },
        { href: '/guide/admin', label: 'คู่มือการใช้งาน', icon: HiBookOpen },
      ],
    },
  ];
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isPublicErrorsMessagePath(pathname)) {
    return <>{children}</>;
  }
  return <AdminDashboardLayout>{children}</AdminDashboardLayout>;
}

function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard adminPortal>
      <MarketingAdminRouteGuard>
        <AdminDashboardShell>{children}</AdminDashboardShell>
      </MarketingAdminRouteGuard>
    </AuthGuard>
  );
}

function AdminDashboardShell({ children }: { children: React.ReactNode }) {
  const { user } = useCurrentUser();
  const { hasPermission, isOwner } = useAdminPermissions();
  const isFullAdmin = user?.role === 'admin' || isOwner;
  const canReadRequests = isFullAdmin || hasPermission('admin.requests.read');
  const canReadVendors = isFullAdmin || hasPermission('admin.vendors.read');
  const canReadTaxonomy = isFullAdmin || hasPermission('admin.taxonomy.read');
  const canReadNotifications = isFullAdmin || hasPermission('admin.notifications.read');
  const canReadReviews = isFullAdmin || hasPermission('admin.reviews_import.read');
  const canReadBankTransfers = isFullAdmin || hasPermission('admin.bank_transfers.read');
  const canReadManualPayouts = isFullAdmin || hasPermission('admin.manual_payouts.read');

  const { data: storeRequestIds } = usePendingStoreRequestIds(canReadRequests);
  const { data: invitationIds } = usePendingVendorInvitationIds(canReadVendors);
  const { data: pendingTaxonomyIds } = usePendingTaxonomyIds(canReadTaxonomy);
  const { data: unreadNotificationCount } = useUnreadCount(canReadNotifications);
  const { data: pendingImportedReviews } = usePendingImportedReviews(1, 1, canReadReviews);
  const { data: pendingBankTransfers } = usePendingBankTransferOrders(1, 1, canReadBankTransfers);
  const { data: pendingManualPayouts } = usePendingManualPayouts(1, 1, canReadManualPayouts);

  const pendingRequestCount =
    (Array.isArray(storeRequestIds) ? storeRequestIds.length : 0) +
    (Array.isArray(invitationIds) ? invitationIds.length : 0);
  const pendingTaxonomyCount =
    (pendingTaxonomyIds?.pendingCategories?.length ?? 0) +
    (pendingTaxonomyIds?.pendingTags?.length ?? 0) +
    (pendingTaxonomyIds?.pendingPetTypes?.length ?? 0) +
    (pendingTaxonomyIds?.pendingBrands?.length ?? 0);
  const pendingImportedReviewCount = pendingImportedReviews?.pagination.total ?? 0;
  const pendingBankTransferCount = pendingBankTransfers?.pagination.total ?? 0;
  const pendingManualPayoutCount = pendingManualPayouts?.pagination.total ?? 0;
  const baseSections = buildAdminNavSections({
    pendingRequestCount,
    pendingTaxonomyCount,
    pendingImportedReviewCount,
    pendingBankTransferCount,
    pendingManualPayoutCount,
    unreadNotificationCount,
  });
  const marketingFiltered = filterAdminNavForRole(baseSections, user?.role);
  const navSections =
    user?.role === 'admin'
      ? marketingFiltered
      : filterNavByPermissions(marketingFiltered, ADMIN_NAV_PERMISSIONS, hasPermission, isOwner);

  return (
    <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
      {children}
    </DashboardShell>
  );
}
