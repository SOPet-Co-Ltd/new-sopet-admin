import { describe, expect, it } from 'vitest';
import { ADMIN_NAV_PERMISSIONS, filterNavByPermissions } from '@/lib/auth/permission-nav';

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
