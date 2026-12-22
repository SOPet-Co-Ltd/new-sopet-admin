import { describe, expect, it } from 'vitest';
import { filterAdminNavForRole, isMarketingAllowedAdminPath } from '@/lib/auth/admin-portal-access';
import { buildAdminNavSections } from '@/components/admin/admin-layout';

describe('admin portal access', () => {
  it('allows marketing on analytics and promotions paths', () => {
    expect(isMarketingAllowedAdminPath('/admin/analytics')).toBe(true);
    expect(isMarketingAllowedAdminPath('/admin/promotions/abc')).toBe(true);
    expect(isMarketingAllowedAdminPath('/admin/stores')).toBe(false);
    expect(isMarketingAllowedAdminPath('/admin/team')).toBe(false);
  });

  it('filters admin nav for marketing role', () => {
    const sections = filterAdminNavForRole(buildAdminNavSections(), 'marketing');
    const hrefs = sections.flatMap((section) => section.items.map((item) => item.href));

    expect(hrefs).toContain('/admin/analytics');
    expect(hrefs).toContain('/admin/promotions');
    expect(hrefs).not.toContain('/admin/stores');
    expect(hrefs).not.toContain('/admin/team');
  });
});
