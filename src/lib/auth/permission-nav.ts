import type { DashboardNavSection } from '@/components/dashboard-shell';

export const ADMIN_NAV_PERMISSIONS: Record<string, string> = {
  '/admin/analytics': 'admin.analytics.read',
  '/admin/stores': 'admin.stores.read',
  '/admin/vendors': 'admin.vendors.read',
  '/admin/customers': 'admin.customers.read',
  '/admin/orders': 'admin.orders.read',
  '/admin/requests': 'admin.requests.read',
  '/admin/reactivation-requests': 'admin.reactivation.read',
  '/admin/reviews': 'admin.reviews_import.read',
  '/admin/bank-transfers': 'admin.bank_transfers.read',
  '/admin/manual-payouts': 'admin.manual_payouts.read',
  '/admin/promotions': 'admin.promotions.read',
  '/admin/taxonomy': 'admin.taxonomy.read',
  '/admin/shipping': 'admin.shipping.read',
  '/admin/marketing/emails': 'admin.marketing_email.read',
  '/admin/blog': 'admin.blog.read',
  '/admin/search/synonyms': 'admin.search.read',
  '/admin/search/keywords': 'admin.search.read',
  '/admin/search/tuning': 'admin.search.read',
  '/admin/search/analytics': 'admin.search.read',
  '/admin/email/templates': 'admin.email_cms.read',
  '/admin/email/containers': 'admin.email_cms.read',
  '/admin/audit-logs': 'admin.audit_logs.read',
  '/admin/notifications': 'admin.notifications.read',
  '/admin/settings': 'admin.settings.read',
  '/admin/team': 'admin.team.read',
  '/guide/admin': 'admin.analytics.read',
};

export const VENDOR_NAV_PERMISSIONS: Record<string, string> = {
  '/vendor': 'vendor.dashboard.read',
  '/vendor/stores': 'vendor.stores.read',
  '/vendor/requests': 'vendor.requests.read',
  '/vendor/orders': 'vendor.orders.read',
  '/vendor/products': 'vendor.products.read',
  '/vendor/customers': 'vendor.customers.read',
  '/vendor/reviews': 'vendor.reviews.read',
  '/vendor/promotions': 'vendor.promotions.read',
  '/vendor/campaigns': 'vendor.campaigns.read',
  '/vendor/team': 'vendor.team.read',
  '/vendor/api': 'vendor.api_keys.read',
  '/vendor/settings': 'vendor.settings.store.read',
  '/vendor/settings?tab=payout': 'vendor.settings.payout.read',
  '/vendor/notifications': 'vendor.notifications.read',
  '/guide/vendor': 'vendor.dashboard.read',
};

export function filterNavByPermissions(
  sections: DashboardNavSection[],
  permissionMap: Record<string, string>,
  hasPermission: (id: string) => boolean,
  isOwner: boolean,
): DashboardNavSection[] {
  if (isOwner) {
    return sections;
  }
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const path = item.href.split('?')[0] ?? item.href;
        const perm = permissionMap[item.href] ?? permissionMap[path];
        if (!perm) {
          return true;
        }
        return hasPermission(perm);
      }),
    }))
    .filter((section) => section.items.length > 0);
}

export function isAdminPathAllowed(
  pathname: string,
  hasPermission: (id: string) => boolean,
  isOwner: boolean,
): boolean {
  if (isOwner) {
    return true;
  }
  if (pathname === '/admin/profile' || pathname.startsWith('/admin/errors-message')) {
    return true;
  }
  const entries = Object.entries(ADMIN_NAV_PERMISSIONS);
  for (const [prefix, perm] of entries) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return hasPermission(perm);
    }
  }
  return true;
}

/**
 * Return the first admin portal route allowed for the current permission set.
 * Falls back to `/admin/profile`, which is always accessible to authenticated
 * admin portal users, so route guards never self-redirect to a blocked route.
 */
export function getFirstAllowedAdminPath(
  hasPermission: (id: string) => boolean,
  isOwner: boolean,
): string {
  if (isOwner) {
    return '/admin/analytics';
  }
  for (const [prefix, perm] of Object.entries(ADMIN_NAV_PERMISSIONS)) {
    if (prefix === '/guide/admin') {
      continue;
    }
    if (hasPermission(perm)) {
      return prefix;
    }
  }
  return '/admin/profile';
}
