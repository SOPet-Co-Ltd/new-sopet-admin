'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const RESERVED_SEGMENTS = new Set(['segments', 'templates', 'campaigns']);

function isCampaignDetailOrNewPath(path: string) {
  if (path === '/admin/marketing/emails/new') {
    return true;
  }
  const suffix = path.replace('/admin/marketing/emails/', '');
  if (!suffix || suffix.includes('/')) {
    return false;
  }
  return !RESERVED_SEGMENTS.has(suffix);
}

const TABS = [
  {
    href: '/admin/marketing/emails',
    label: 'ภาพรวม',
    match: (path: string) => path === '/admin/marketing/emails',
  },
  {
    href: '/admin/marketing/emails/campaigns',
    label: 'แคมเปญ',
    match: (path: string) =>
      path.startsWith('/admin/marketing/emails/campaigns') || isCampaignDetailOrNewPath(path),
  },
  {
    href: '/admin/marketing/emails/segments',
    label: 'กลุ่มลูกค้า',
    match: (path: string) => path.startsWith('/admin/marketing/emails/segments'),
  },
  {
    href: '/admin/marketing/emails/templates',
    label: 'เทมเพลต',
    match: (path: string) => path.startsWith('/admin/marketing/emails/templates'),
  },
] as const;

export function MarketingEmailSubNav() {
  const pathname = usePathname() ?? '';

  return (
    <nav
      className="flex flex-wrap gap-1 rounded-xl border border-border bg-surface/50 p-1"
      aria-label="เมนูอีเมลการตลาด"
    >
      {TABS.map((tab) => {
        const active = tab.match(pathname);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              active
                ? 'bg-card text-ink shadow-sm'
                : 'text-muted-foreground hover:bg-card/60 hover:text-ink',
            )}
            aria-current={active ? 'page' : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
