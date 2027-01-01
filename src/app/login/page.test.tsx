import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage, { resetLoginDashboardNavigationForTests } from './page';

const assign = vi.fn();

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>();
  return {
    ...actual,
    useQueryClient: () => ({ clear: vi.fn() }),
  };
});

const hasClientSession = vi.fn(() => false);

vi.mock('@/lib/api/client', () => ({
  hasClientSession: () => hasClientSession(),
}));

const clearStaleClientSession = vi.fn();
const clearAuthSession = vi.fn();

vi.mock('@/lib/auth-session', () => ({
  AUTH_SESSION_MESSAGE_KEY: 'sopet-admin-auth-message',
  clearStaleClientSession: (...args: unknown[]) => clearStaleClientSession(...args),
  clearAuthSession: (...args: unknown[]) => clearAuthSession(...args),
}));

const fetchAuthSession = vi.fn();
const refreshViaBff = vi.fn();

vi.mock('@/lib/auth/client-session', () => ({
  fetchAuthSession: () => fetchAuthSession(),
  refreshViaBff: () => refreshViaBff(),
}));

const useCurrentUser = vi.fn();
const login = { mutateAsync: vi.fn(), isPending: false };
const switchPortal = { mutateAsync: vi.fn(), isPending: false };

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => useCurrentUser(),
  useLogin: () => login,
  useSwitchPortal: () => switchPortal,
  getDashboardPath: (role?: string) => {
    if (role === 'admin') return '/admin/stores';
    if (role === 'vendor') return '/vendor';
    return '/login';
  },
  getPostLoginPath: (user?: { role?: string; availablePortals?: string[] } | null) => {
    if (user?.availablePortals?.includes('admin') && user?.availablePortals?.includes('vendor')) {
      return '/select-portal';
    }
    if (user?.role === 'admin') return '/admin/stores';
    if (user?.role === 'vendor') return '/vendor';
    return '/login';
  },
}));

const requestReset = { mutateAsync: vi.fn(), isPending: false };

vi.mock('@/hooks/usePasswordReset', () => ({
  useRequestPasswordReset: () => requestReset,
}));

function openForgotPasswordForm() {
  fireEvent.click(screen.getByRole('button', { name: 'ลืมรหัสผ่าน?' }));
}

function stubLocationAssign() {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { assign },
  });
}

describe('LoginPage session', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetLoginDashboardNavigationForTests();
    stubLocationAssign();
    hasClientSession.mockReturnValue(false);
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
    login.isPending = false;
  });

  it('clears stale local auth without calling logout when the form opens', async () => {
    render(<LoginPage />);

    await waitFor(() => {
      expect(clearStaleClientSession).toHaveBeenCalled();
    });
  });
});

describe('LoginPage dashboard redirect (intermittent soft-nav regression)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetLoginDashboardNavigationForTests();
    stubLocationAssign();
    hasClientSession.mockReturnValue(false);
    login.isPending = false;
    fetchAuthSession.mockResolvedValue({ authenticated: true });
    refreshViaBff.mockResolvedValue(false);
  });

  it('full-page navigates to admin stores after a successful admin login', async () => {
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
    login.mutateAsync.mockResolvedValue({
      user: { id: '1', email: 'admin@sopet.org', fullName: 'Admin', role: 'admin' },
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'admin@sopet.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('กรอกรหัสผ่าน'), {
      target: { value: 'P@ssw0rd' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }));

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('redirects dual-role user to /select-portal after login', async () => {
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
    login.mutateAsync.mockResolvedValue({
      user: {
        id: '2',
        email: 'dual@sopet.org',
        fullName: 'Dual User',
        role: 'admin',
        availablePortals: ['admin', 'vendor'],
      },
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'dual@sopet.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('กรอกรหัสผ่าน'), {
      target: { value: 'P@ssw0rd' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }));

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/select-portal');
    });
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('full-page navigates to vendor dashboard after a successful vendor login', async () => {
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
    login.mutateAsync.mockResolvedValue({
      user: { id: '2', email: 'vendor@sopet.org', fullName: 'Vendor', role: 'vendor' },
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'vendor@sopet.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('กรอกรหัสผ่าน'), {
      target: { value: 'P@ssw0rd' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }));

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/vendor');
    });
  });

  it('does not navigate when login fails', async () => {
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
    login.mutateAsync.mockRejectedValue(new Error('เข้าสู่ระบบไม่สำเร็จ'));

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'wrong@sopet.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('กรอกรหัสผ่าน'), {
      target: { value: 'bad' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('เข้าสู่ระบบไม่สำเร็จ');
    });
    expect(assign).not.toHaveBeenCalled();
  });

  it('full-page navigates when an authenticated session is already present', async () => {
    hasClientSession.mockReturnValue(true);
    useCurrentUser.mockReturnValue({
      user: { id: '1', email: 'admin@sopet.org', fullName: 'Admin', role: 'admin' },
      isAuthenticated: true,
    });
    fetchAuthSession.mockResolvedValue({ authenticated: true });

    render(<LoginPage />);

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
    expect(refreshViaBff).not.toHaveBeenCalled();
  });
});

describe('LoginPage stale companion cookie (redirect loop regression)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetLoginDashboardNavigationForTests();
    stubLocationAssign();
    hasClientSession.mockReturnValue(true);
    useCurrentUser.mockReturnValue({
      user: { id: '1', email: 'admin@sopet.org', fullName: 'Admin', role: 'admin' },
      isAuthenticated: true,
    });
    login.isPending = false;
  });

  it('does not navigate and clears auth when companion exists but session is dead and refresh fails', async () => {
    fetchAuthSession.mockResolvedValue({ authenticated: false });
    refreshViaBff.mockResolvedValue(false);

    render(<LoginPage />);

    await waitFor(() => {
      expect(clearAuthSession).toHaveBeenCalled();
    });
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'เข้าสู่ระบบ' })).toBeInTheDocument();
  });

  it('navigates when BFF session is live', async () => {
    fetchAuthSession.mockResolvedValue({ authenticated: true });

    render(<LoginPage />);

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
    expect(refreshViaBff).not.toHaveBeenCalled();
  });

  it('navigates after refresh recovers a dead access cookie', async () => {
    fetchAuthSession
      .mockResolvedValueOnce({ authenticated: false })
      .mockResolvedValueOnce({ authenticated: true });
    refreshViaBff.mockResolvedValue(true);

    render(<LoginPage />);

    await waitFor(() => {
      expect(assign).toHaveBeenCalledWith('/admin/stores');
    });
    expect(refreshViaBff).toHaveBeenCalled();
    expect(fetchAuthSession.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});

describe('LoginPage forgot-password message styling (row 30 regression)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetLoginDashboardNavigationForTests();
    stubLocationAssign();
    hasClientSession.mockReturnValue(false);
    useCurrentUser.mockReturnValue({ user: null, isAuthenticated: false });
  });

  it('shows the success message in success styling, not plain gray muted text', async () => {
    requestReset.mutateAsync.mockResolvedValue('ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว');

    render(<LoginPage />);
    openForgotPasswordForm();

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'vendor@sopet.org' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'ส่งลิงก์รีเซ็ตรหัสผ่าน' }));

    const message = await screen.findByRole('status');
    expect(message).toHaveTextContent('ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว');
    expect(message.className).toContain('text-success');
    expect(message.className).not.toContain('text-muted');
  });

  it('shows a failed request in danger/alert styling, distinct from the success case', async () => {
    requestReset.mutateAsync.mockRejectedValue(new Error('ส่งคำขอไม่สำเร็จ'));

    render(<LoginPage />);
    openForgotPasswordForm();

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'vendor@sopet.org' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'ส่งลิงก์รีเซ็ตรหัสผ่าน' }));

    const message = await waitFor(() => screen.getByRole('alert'));
    expect(message).toHaveTextContent('ส่งคำขอไม่สำเร็จ');
    expect(message.className).toContain('text-danger');
  });
});
