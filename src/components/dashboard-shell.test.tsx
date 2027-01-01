import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardShell } from './dashboard-shell';

const mockPathname = vi.hoisted(() => ({ value: '/admin/analytics' }));

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname.value,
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

vi.mock('@/hooks/useTheme', () => ({
  useTheme: vi.fn(),
}));

vi.mock('@/lib/react-query/prefetch-dashboard-nav', () => ({
  createDashboardNavPrefetchHandlers: () => ({
    onMouseEnter: vi.fn(),
    onFocus: vi.fn(),
  }),
}));

import { useCurrentUser, useLogout } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';

const mockedUseCurrentUser = vi.mocked(useCurrentUser);
const mockedUseLogout = vi.mocked(useLogout);
const mockedUseTheme = vi.mocked(useTheme);

const navSections = [
  {
    title: 'ภาพรวม',
    items: [{ href: '/admin/analytics', label: 'ภาพรวม', exact: true }],
  },
];

describe('DashboardShell sidebar footer', () => {
  beforeEach(() => {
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
  });

  it('shows user info, labeled theme toggle, and logout action in sidebar footer', () => {
    mockedUseCurrentUser.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@sopet.org',
        fullName: 'Admin User',
        role: 'admin',
      },
      isAuthenticated: true,
    });

    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>content</div>
      </DashboardShell>,
    );

    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText('admin@sopet.org')).toBeInTheDocument();
    expect(screen.getByText('โหมดสว่าง')).toBeInTheDocument();
    expect(screen.getByText('สลับ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ออกจากระบบ' })).toBeInTheDocument();
  });

  it('calls logout when logout action is clicked', async () => {
    const logout = vi.fn();
    mockedUseLogout.mockReturnValue(logout);
    mockedUseCurrentUser.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@sopet.org',
        fullName: 'Admin User',
        role: 'admin',
      },
      isAuthenticated: true,
    });

    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>content</div>
      </DashboardShell>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }));

    expect(logout).toHaveBeenCalledOnce();
  });

  it('hides user info when user is not available', () => {
    mockedUseCurrentUser.mockReturnValue({
      user: null,
      isAuthenticated: false,
    });

    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>content</div>
      </DashboardShell>,
    );

    expect(screen.queryByText('admin@sopet.org')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ออกจากระบบ' })).toBeInTheDocument();
  });
});

describe('DashboardShell email studio layout', () => {
  beforeEach(() => {
    mockPathname.value = '/admin/analytics';
    mockedUseLogout.mockReturnValue(vi.fn());
    mockedUseCurrentUser.mockReturnValue({
      user: null,
      isAuthenticated: false,
    });
    mockedUseTheme.mockReturnValue({
      theme: 'light',
      mounted: true,
      toggleTheme: vi.fn(),
      isDark: false,
      setTheme: vi.fn(),
      systemTheme: 'light',
      storedTheme: null,
    });
  });

  it('uses document column on list routes', () => {
    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>content</div>
      </DashboardShell>,
    );

    const main = screen.getByRole('main');
    expect(main).not.toHaveAttribute('data-email-studio', 'true');
    expect(main.querySelector('.max-w-7xl')).toBeInTheDocument();
  });

  it('uses full-height studio on template editor routes', () => {
    mockPathname.value = '/admin/email/templates/ADMIN_INVITE';
    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>studio</div>
      </DashboardShell>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('data-email-studio', 'true');
    expect(main.querySelector('.max-w-6xl')).not.toBeInTheDocument();
  });
});

describe('DashboardShell collapse toggle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockedUseLogout.mockReturnValue(vi.fn());
    mockedUseCurrentUser.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@sopet.org',
        fullName: 'Admin User',
        role: 'admin',
      },
      isAuthenticated: true,
    });
    mockedUseTheme.mockReturnValue({
      theme: 'light',
      mounted: true,
      toggleTheme: vi.fn(),
      isDark: false,
      setTheme: vi.fn(),
      systemTheme: 'light',
      storedTheme: null,
    });
  });

  it('collapses the desktop sidenav, updates aria state, and persists preference', async () => {
    const user = userEvent.setup();

    render(
      <DashboardShell brandHref="/admin" brandLabel="Admin" navSections={navSections}>
        <div>content</div>
      </DashboardShell>,
    );

    const toggle = screen.getByRole('button', { name: 'ย่อเมนู' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('aside[data-collapsed="false"]')).toBeInTheDocument();

    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'ขยายเมนู' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.querySelector('aside[data-collapsed="true"]')).toBeInTheDocument();
    expect(window.localStorage.getItem('sopet-admin-sidebar-collapsed')).toBe('1');
  });
});
