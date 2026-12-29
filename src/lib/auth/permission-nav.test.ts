import { describe, expect, it } from 'vitest';
import {
  ADMIN_NAV_PERMISSIONS,
  filterNavByPermissions,
  getFirstAllowedAdminPath,
} from '@/lib/auth/permission-nav';

describe('filterNavByPermissions', () => {
  const sections = [
    {
      title: 'Test',
      items: [
        { href: '/admin/orders', label: 'Orders' },
        { href: '/admin/team', label: 'Team' },
      ],
    },
  ];

  it('keeps all items for owner bypass', () => {
    const result = filterNavByPermissions(sections, ADMIN_NAV_PERMISSIONS, () => false, true);
    expect(result[0].items).toHaveLength(2);
  });

  it('filters items without matching permission', () => {
    const result = filterNavByPermissions(
      sections,
      ADMIN_NAV_PERMISSIONS,
      (id) => id === 'admin.team.read',
      false,
    );
    expect(result[0].items.map((i) => i.href)).toEqual(['/admin/team']);
  });
});

describe('getFirstAllowedAdminPath', () => {
  it('returns analytics for owners', () => {
    expect(getFirstAllowedAdminPath(() => false, true)).toBe('/admin/analytics');
  });

  it('returns first permitted admin route when analytics is not granted', () => {
    expect(getFirstAllowedAdminPath((id) => id === 'admin.orders.read', false)).toBe(
      '/admin/orders',
    );
  });

  it('falls back to /admin/profile when staff has no matching nav permissions', () => {
    expect(getFirstAllowedAdminPath(() => false, false)).toBe('/admin/profile');
  });

  it('does not pick /guide/admin ahead of /admin/profile', () => {
    expect(getFirstAllowedAdminPath((id) => id === 'admin.analytics.read', false)).toBe(
      '/admin/analytics',
    );
  });
});
