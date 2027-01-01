import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import VendorSettingsPage from './page';

const mockReplace = vi.fn();
const mockSearchParams = { value: new URLSearchParams() };
const mockIsOwner = { value: true };
const mockRoleLoading = { value: false };

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/vendor/settings',
  useSearchParams: () => mockSearchParams.value,
}));

vi.mock('@hookform/resolvers/zod', () => ({
  zodResolver: () => undefined,
}));

vi.mock('react-hook-form', () => ({
  useForm: () => ({
    register: vi.fn(),
    handleSubmit:
      (handler: (values: unknown) => void) => (event?: { preventDefault?: () => void }) => {
        event?.preventDefault?.();
        return handler({});
      },
    formState: { errors: {} },
    reset: vi.fn(),
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => ({
    user: { fullName: 'Vendor User', email: 'vendor@sopet.org' },
  }),
}));

vi.mock('@/hooks/useMembershipRole', () => ({
  useIsStoreOwner: () => ({ isOwner: mockIsOwner.value, isLoading: mockRoleLoading.value }),
}));

vi.mock('@/hooks/useStoreSettings', () => ({
  useMyStore: () => ({ data: null, isLoading: false }),
  useUpdateStore: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useUpdateStorePayout: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('@/lib/constants/thai-banks', () => ({
  THAI_BANKS: [],
}));

vi.mock('@/components/vendor/shipping-settings-panel', () => ({
  VendorShippingPanel: () => <div data-testid="shipping-panel" />,
}));

vi.mock('@/components/vendor/vendor-payout-account-panel', () => ({
  VendorPayoutAccountPanel: () => null,
}));

vi.mock('@/components/vendor/vendor-payout-balance-panel', () => ({
  VendorPayoutBalancePanel: () => null,
}));

vi.mock('@/components/vendor/vendor-payout-history-panel', () => ({
  VendorPayoutHistoryPanel: () => null,
}));

vi.mock('@/components/vendor/vendor-store-settings-panel', () => ({
  VendorStoreSettingsPanel: () => null,
}));

describe('VendorSettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams.value = new URLSearchParams();
    mockIsOwner.value = true;
    mockRoleLoading.value = false;
  });

  it('links to the vendor error catalog from settings and omits duplicate profile tab', () => {
    render(<VendorSettingsPage />);

    expect(screen.getByRole('link', { name: 'รหัสข้อผิดพลาด' })).toHaveAttribute(
      'href',
      '/vendor/errors-message',
    );
    expect(screen.queryByRole('tab', { name: 'บัญชีผู้ใช้' })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'ข้อมูลร้านค้า' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('redirects ?tab=profile to /vendor/profile', () => {
    mockSearchParams.value = new URLSearchParams('tab=profile');
    render(<VendorSettingsPage />);
    expect(mockReplace).toHaveBeenCalledWith('/vendor/profile');
  });

  it('redirects non-owners to /vendor/profile', () => {
    mockIsOwner.value = false;
    render(<VendorSettingsPage />);
    expect(mockReplace).toHaveBeenCalledWith('/vendor/profile');
  });

  it('does not redirect while membership role is still loading', () => {
    mockIsOwner.value = false;
    mockRoleLoading.value = true;
    render(<VendorSettingsPage />);
    expect(mockReplace).not.toHaveBeenCalled();
    expect(screen.queryByRole('tab', { name: 'ข้อมูลร้านค้า' })).not.toBeInTheDocument();
  });
});
