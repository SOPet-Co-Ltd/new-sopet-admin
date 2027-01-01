import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserProfilePageContent } from './user-profile-page';

const mockUser = {
  id: 'u1',
  fullName: 'Somchai Pet',
  email: 'somchai@sopet.org',
  role: 'vendor',
  emailVerified: false,
  profilePhotoUrl: null,
  availablePortals: ['admin', 'vendor'] as Array<'admin' | 'vendor'>,
};
const updateProfile = { mutateAsync: vi.fn(), isPending: false };
const changePassword = { mutateAsync: vi.fn(), isPending: false };
const resendVerification = {
  mutateAsync: vi.fn(),
  isResendDisabled: false,
  resendButtonLabel: 'ส่งอีเมลยืนยันอีกครั้ง',
};
const logout = vi.fn();
const pendingCardSpy = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useCurrentUser: () => ({ user: mockUser }),
  useLogout: () => logout,
  useSwitchPortal: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useStoreSettings', () => ({
  useUpdateUserProfile: () => updateProfile,
  useChangePassword: () => changePassword,
}));

vi.mock('@/hooks/useEmailVerification', () => ({
  useResendEmailVerification: () => resendVerification,
}));

vi.mock('@/hooks/useMyStores', () => ({
  useMyStores: () => ({
    data: [{ store: { id: 's1', name: 'Paws Shop' }, membershipRole: 'owner' }],
    isLoading: false,
  }),
}));

vi.mock('@/hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn(), toggleTheme: vi.fn() }),
}));

vi.mock('@/components/ui/image-upload-field', () => ({
  ImageUploadField: ({ label, onChange }: { label: string; onChange: (url: string) => void }) => (
    <button type="button" onClick={() => onChange('https://cdn.sopet.org/profiles/avatar.png')}>
      {label}
    </button>
  ),
}));

vi.mock('@/components/pending-portal-invitations-card', () => ({
  PendingPortalInvitationsCard: (props: { includeStoreInvitations?: boolean }) => {
    pendingCardSpy(props);
    return <div data-testid="pending-invitations-card" />;
  },
}));

describe('UserProfilePageContent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateProfile.isPending = false;
    changePassword.isPending = false;
  });

  it('renders user info, photo upload, stores, and saves profile updates', async () => {
    updateProfile.mutateAsync.mockResolvedValue({});

    render(<UserProfilePageContent />);

    expect(screen.getByLabelText(/ชื่อ-นามสกุล/)).toHaveValue('Somchai Pet');
    expect(screen.getByLabelText(/อีเมล/)).toHaveValue('somchai@sopet.org');
    expect(screen.getByText('ยังไม่ยืนยัน')).toBeInTheDocument();
    expect(screen.getByText('Paws Shop')).toBeInTheDocument();
    expect(screen.getByTestId('pending-invitations-card')).toBeInTheDocument();
    expect(pendingCardSpy).toHaveBeenCalledWith({ includeStoreInvitations: true });

    fireEvent.click(screen.getByRole('button', { name: 'รูปโปรไฟล์' }));
    fireEvent.change(screen.getByLabelText(/ชื่อ-นามสกุล/), {
      target: { value: 'Somchai Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'บันทึกข้อมูล' }));

    await waitFor(() => {
      expect(updateProfile.mutateAsync).toHaveBeenCalledWith({
        fullName: 'Somchai Updated',
        profilePhotoUrl: 'https://cdn.sopet.org/profiles/avatar.png',
      });
      expect(screen.getByText('บันทึกข้อมูลแล้ว')).toBeInTheDocument();
    });
  });

  it('allows resending email verification and signing out', async () => {
    resendVerification.mutateAsync.mockResolvedValue('sent');

    render(<UserProfilePageContent />);

    fireEvent.click(screen.getByRole('button', { name: 'ส่งอีเมลยืนยันอีกครั้ง' }));
    await waitFor(() => {
      expect(resendVerification.mutateAsync).toHaveBeenCalled();
      expect(screen.getByText('ส่งอีเมลยืนยันแล้ว')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'ออกจากระบบ' }));
    expect(logout).toHaveBeenCalled();
  });

  it('validates and submits password changes', async () => {
    changePassword.mutateAsync.mockResolvedValue('Password updated successfully');

    render(<UserProfilePageContent />);

    fireEvent.click(screen.getByRole('button', { name: 'เปลี่ยนรหัสผ่าน' }));

    fireEvent.change(screen.getByLabelText(/รหัสผ่านปัจจุบัน/), {
      target: { value: 'oldpass123' },
    });
    fireEvent.change(screen.getByLabelText(/^รหัสผ่านใหม่/), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByLabelText(/ยืนยันรหัสผ่านใหม่/), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' }));

    expect(screen.getByText('รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร')).toBeInTheDocument();
    expect(changePassword.mutateAsync).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^รหัสผ่านใหม่/), {
      target: { value: 'newpass123' },
    });
    fireEvent.change(screen.getByLabelText(/ยืนยันรหัสผ่านใหม่/), {
      target: { value: 'newpass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'บันทึกรหัสผ่านใหม่' }));

    await waitFor(() => {
      expect(changePassword.mutateAsync).toHaveBeenCalledWith({
        currentPassword: 'oldpass123',
        newPassword: 'newpass123',
      });
      expect(screen.getByText('Password updated successfully')).toBeInTheDocument();
    });
  });
});
