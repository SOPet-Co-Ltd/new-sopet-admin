import type { DashboardNavSection } from '@/components/dashboard-shell';
import type { PortalType, User } from '@/types';

export const ADMIN_PORTAL_LOGIN_ROLES = new Set(['admin', 'admin_staff', 'marketing']);

export function isAdminPortalLoginRole(role?: string): boolean {
  return role != null && ADMIN_PORTAL_LOGIN_ROLES.has(role);
}

export function getActivePortal(role?: string): PortalType | null {
  if (isAdminPortalLoginRole(role)) return 'admin';
  if (role === 'vendor') return 'vendor';
  return null;
}

export function hasMultiplePortals(user?: Pick<User, 'availablePortals'> | null): boolean {
  const portals = user?.availablePortals;
  return Boolean(portals && portals.includes('admin') && portals.includes('vendor'));
}

export function getAdminPortalDashboardPath(role?: string): string {
  if (role === 'marketing' || role === 'admin_staff') return '/admin/analytics';
  if (role === 'admin') return '/admin/stores';
  return '/login';
}

/** Path prefixes marketing staff may access in the admin dashboard. */
const MARKETING_ALLOWED_PREFIXES = [
  '/admin/analytics',
  '/admin/promotions',
  '/admin/taxonomy',
  '/admin/marketing',
  '/admin/blog',
  '/admin/search',
  '/admin/notifications',
  '/admin/profile',
  '/guide/admin',
] as const;

export function isMarketingAllowedAdminPath(pathname: string): boolean {
  if (isPublicAdminPath(pathname)) {
    return true;
  }
  return MARKETING_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isPublicAdminPath(pathname: string): boolean {
  return pathname === '/admin/errors-message';
}

export function filterAdminNavForRole(
  sections: DashboardNavSection[],
  role?: string,
): DashboardNavSection[] {
  if (role !== 'marketing') {
    return sections;
  }

  const allowedHrefs = new Set<string>([
    '/admin/analytics',
    '/admin/promotions',
    '/admin/taxonomy',
    '/admin/marketing/emails',
    '/admin/blog',
    '/admin/search/synonyms',
    '/admin/search/keywords',
    '/admin/search/tuning',
    '/admin/search/analytics',
    '/admin/notifications',
    '/admin/profile',
    '/guide/admin',
  ]);

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => allowedHrefs.has(item.href.split('?')[0] ?? item.href)),
    }))
    .filter((section) => section.items.length > 0);
}
