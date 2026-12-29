import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IamRole, PermissionCatalog } from '@/lib/api/iam';
import { ApiError } from '@/lib/api/errors-core';
import { IamRolesPanel } from './iam-roles-panel';
import { AdminTeamRolesTab } from './admin-team-roles-tab';
import { VendorTeamRolesTab } from './vendor-team-roles-tab';

const mockAdminMutations = {
  create: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  update: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  remove: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  resetPreset: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
};

const mockStoreMutations = {
  create: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  update: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  remove: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
  resetPreset: { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
};

const sampleCatalog: PermissionCatalog = {
  domain: 'admin',
  sections: [
    {
      id: 'orders',
      labelTh: 'คำสั่งซื้อ',
      permissions: [
        { id: 'admin.orders.read', labelTh: 'ดูคำสั่งซื้อ' },
        { id: 'admin.orders.update', labelTh: 'จัดการคำสั่งซื้อ' },
      ],
    },
  ],
};

const presetRole: IamRole = {
  id: 'role-preset',
  name: 'การตลาด',
  isPreset: true,
  presetKey: 'marketing',
  permissionIds: ['admin.orders.read'],
};

const customRole: IamRole = {
  id: 'role-custom',
  name: 'ผู้ช่วยออเดอร์',
  isPreset: false,
  presetKey: null,
  permissionIds: ['admin.orders.read'],
};

const mockUseAdminRoles = vi.fn();
const mockUseStoreRoles = vi.fn();
const mockUseAdminPermissionCatalog = vi.fn();
const mockUseStorePermissionCatalog = vi.fn();
const mockUseAdminPermissions = vi.fn();
const mockUseStorePermissions = vi.fn();

vi.mock('@/hooks/useIamRoles', () => ({
  useAdminRoles: (...args: unknown[]) => mockUseAdminRoles(...args),
  useStoreRoles: (...args: unknown[]) => mockUseStoreRoles(...args),
  useAdminPermissionCatalog: (...args: unknown[]) => mockUseAdminPermissionCatalog(...args),
  useStorePermissionCatalog: (...args: unknown[]) => mockUseStorePermissionCatalog(...args),
  useAdminRoleMutations: () => mockAdminMutations,
  useStoreRoleMutations: () => mockStoreMutations,
}));

vi.mock('@/hooks/usePermissions', () => ({
  useAdminPermissions: () => mockUseAdminPermissions(),
  useStorePermissions: () => mockUseStorePermissions(),
}));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('IamRolesPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps editor open while create is pending and returns to list only after resolve', async () => {
    const user = userEvent.setup();
    const pending = deferred<IamRole>();
    const onCreate = vi.fn(() => pending.promise);

    render(
      <IamRolesPanel
        roles={[presetRole, customRole]}
        catalog={sampleCatalog}
        canManage
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'สร้างบทบาท' }));
    await user.type(screen.getByLabelText('ชื่อบทบาท'), 'บทบาทใหม่');
    await user.click(screen.getByLabelText('ดูคำสั่งซื้อ'));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(onCreate).toHaveBeenCalledWith({
      name: 'บทบาทใหม่',
      permissionIds: ['admin.orders.read'],
    });

    // Must remain in editor while promise is pending
    expect(screen.getByRole('heading', { name: 'สร้างบทบาท' })).toBeInTheDocument();
    const savingButton = screen.getByRole('button', { name: 'กำลังบันทึก...' });
    expect(savingButton).toBeDisabled();

    pending.resolve(customRole);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'บทบาทและสิทธิ์' })).toBeInTheDocument();
    });
  });

  it('stays in editor, preserves input, and shows alert when create fails', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockRejectedValue(
      new ApiError({
        code: 'INSUFFICIENT_PERMISSION',
        message: 'Cannot grant permissions you do not hold',
        status: 403,
      }),
    );

    render(
      <IamRolesPanel
        roles={[presetRole]}
        catalog={sampleCatalog}
        canManage
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'สร้างบทบาท' }));
    await user.type(screen.getByLabelText('ชื่อบทบาท'), 'บทบาททดสอบ');
    await user.click(screen.getByLabelText('จัดการคำสั่งซื้อ'));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'สร้างบทบาท' })).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อบทบาท')).toHaveValue('บทบาททดสอบ');
    expect(screen.getByLabelText('จัดการคำสั่งซื้อ')).toBeChecked();
  });

  it('stays in editor, preserves input, and shows alert when edit fails', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn().mockRejectedValue(new Error('network down'));

    render(
      <IamRolesPanel
        roles={[customRole]}
        catalog={sampleCatalog}
        canManage
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'แก้ไข' }));
    const nameInput = screen.getByLabelText('ชื่อบทบาท');
    await user.clear(nameInput);
    await user.type(nameInput, 'ชื่อใหม่');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'แก้ไขบทบาท' })).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อบทบาท')).toHaveValue('ชื่อใหม่');
  });

  it('keeps delete dialog open and displays alert when delete fails', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockRejectedValue(
      new ApiError({
        code: 'ROLE_NOT_FOUND',
        message: 'Role not found',
        status: 404,
      }),
    );

    render(
      <IamRolesPanel
        roles={[customRole]}
        catalog={sampleCatalog}
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={onDelete}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'ลบ' }));
    await user.type(screen.getByLabelText(/พิมพ์ "ลบบทบาทนี้"/), 'ลบบทบาทนี้');
    const confirmButtons = screen.getAllByRole('button', { name: 'ลบ' });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith('role-custom');
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows alert in list view when preset reset fails', async () => {
    const user = userEvent.setup();
    const onResetPreset = vi.fn().mockRejectedValue(
      new ApiError({
        code: 'NOT_PRESET',
        message: 'Only preset roles can be reset',
        status: 400,
      }),
    );

    render(
      <IamRolesPanel
        roles={[presetRole]}
        catalog={sampleCatalog}
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={onResetPreset}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'รีเซ็ต' }));

    await waitFor(() => {
      expect(onResetPreset).toHaveBeenCalledWith('role-preset');
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('disables submit when editing a role while catalog is loading or missing', async () => {
    const user = userEvent.setup();
    render(
      <IamRolesPanel
        roles={[customRole]}
        catalog={undefined}
        isCatalogLoading
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'แก้ไข' }));

    expect(screen.getByRole('button', { name: 'บันทึก' })).toBeDisabled();
    expect(screen.getByText('กำลังโหลดรายการสิทธิ์...')).toBeInTheDocument();
  });

  it('shows catalog error with retry button and disables submit', async () => {
    const user = userEvent.setup();
    const onRetryCatalog = vi.fn();
    render(
      <IamRolesPanel
        roles={[customRole]}
        catalog={undefined}
        catalogError={new Error('failed')}
        onRetryCatalog={onRetryCatalog}
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'แก้ไข' }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'บันทึก' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'ลองใหม่' }));
    expect(onRetryCatalog).toHaveBeenCalledTimes(1);
  });

  it('shows loadError with retry button in list view', async () => {
    const user = userEvent.setup();
    const onRetryLoad = vi.fn();
    render(
      <IamRolesPanel
        roles={[]}
        catalog={sampleCatalog}
        loadError={new Error('failed')}
        onRetryLoad={onRetryLoad}
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'ลองใหม่' }));
    expect(onRetryLoad).toHaveBeenCalledTimes(1);
  });

  it('shows empty state with create action when roles list is empty', () => {
    render(
      <IamRolesPanel
        roles={[]}
        catalog={sampleCatalog}
        canManage
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onResetPreset={vi.fn()}
      />,
    );

    expect(screen.getByText('ยังไม่มีบทบาทที่กำหนดไว้')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'สร้างบทบาท' }).length).toBeGreaterThanOrEqual(2);
  });
});

describe('Team role tabs wire mutateAsync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAdminPermissions.mockReturnValue({
      isOwner: true,
      hasPermission: () => true,
      isLoading: false,
    });
    mockUseStorePermissions.mockReturnValue({
      isStoreOwner: true,
      hasPermission: () => true,
      isLoading: false,
    });
    mockUseAdminRoles.mockReturnValue({
      data: [presetRole, customRole],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
    mockUseStoreRoles.mockReturnValue({
      data: [presetRole, customRole],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
    mockUseAdminPermissionCatalog.mockReturnValue({
      data: sampleCatalog,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
    mockUseStorePermissionCatalog.mockReturnValue({
      data: sampleCatalog,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
    mockAdminMutations.create.mutateAsync.mockResolvedValue(customRole);
    mockAdminMutations.update.mutateAsync.mockResolvedValue(customRole);
    mockAdminMutations.remove.mutateAsync.mockResolvedValue(true);
    mockAdminMutations.resetPreset.mutateAsync.mockResolvedValue(presetRole);
    mockStoreMutations.create.mutateAsync.mockResolvedValue(customRole);
    mockStoreMutations.update.mutateAsync.mockResolvedValue(customRole);
    mockStoreMutations.remove.mutateAsync.mockResolvedValue(true);
    mockStoreMutations.resetPreset.mutateAsync.mockResolvedValue(presetRole);
  });

  it('AdminTeamRolesTab passes canView=false to role hooks and shows loading while permissions load', () => {
    mockUseAdminPermissions.mockReturnValue({
      isOwner: false,
      hasPermission: () => false,
      isLoading: true,
    });

    render(<AdminTeamRolesTab />);

    expect(mockUseAdminRoles).toHaveBeenCalledWith(false);
    expect(mockUseAdminPermissionCatalog).toHaveBeenCalledWith(false);
    expect(screen.getByText('กำลังโหลด...')).toBeInTheDocument();
    expect(screen.queryByText('คุณไม่มีสิทธิ์ดูบทบาทและสิทธิ์')).not.toBeInTheDocument();
  });

  it('VendorTeamRolesTab passes canView=false to role hooks and shows loading while permissions load', () => {
    mockUseStorePermissions.mockReturnValue({
      isStoreOwner: false,
      hasPermission: () => false,
      isLoading: true,
    });

    render(<VendorTeamRolesTab />);

    expect(mockUseStoreRoles).toHaveBeenCalledWith(false);
    expect(mockUseStorePermissionCatalog).toHaveBeenCalledWith(false);
    expect(screen.getByText('กำลังโหลด...')).toBeInTheDocument();
    expect(screen.queryByText('คุณไม่มีสิทธิ์ดูบทบาทและสิทธิ์')).not.toBeInTheDocument();
  });

  it('AdminTeamRolesTab calls mutateAsync for create, update, delete, and reset', async () => {
    const user = userEvent.setup();
    render(<AdminTeamRolesTab />);

    // Create
    await user.click(screen.getByRole('button', { name: 'สร้างบทบาท' }));
    await user.type(screen.getByLabelText('ชื่อบทบาท'), 'Admin Custom');
    await user.click(screen.getByLabelText('ดูคำสั่งซื้อ'));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockAdminMutations.create.mutateAsync).toHaveBeenCalledWith({
        name: 'Admin Custom',
        permissionIds: ['admin.orders.read'],
      });
    });
    expect(mockAdminMutations.create.mutate).not.toHaveBeenCalled();

    // Update
    await user.click(screen.getAllByRole('button', { name: 'แก้ไข' })[1]);
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockAdminMutations.update.mutateAsync).toHaveBeenCalledWith({
        roleId: 'role-custom',
        input: { name: 'ผู้ช่วยออเดอร์', permissionIds: ['admin.orders.read'] },
      });
    });
    expect(mockAdminMutations.update.mutate).not.toHaveBeenCalled();

    // Delete
    await user.click(screen.getByRole('button', { name: 'ลบ' }));
    await user.type(screen.getByLabelText(/พิมพ์ "ลบบทบาทนี้"/), 'ลบบทบาทนี้');
    const confirmButtons = screen.getAllByRole('button', { name: 'ลบ' });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(mockAdminMutations.remove.mutateAsync).toHaveBeenCalledWith('role-custom');
    });
    expect(mockAdminMutations.remove.mutate).not.toHaveBeenCalled();

    // Reset preset
    await user.click(screen.getByRole('button', { name: 'รีเซ็ต' }));

    await waitFor(() => {
      expect(mockAdminMutations.resetPreset.mutateAsync).toHaveBeenCalledWith('role-preset');
    });
    expect(mockAdminMutations.resetPreset.mutate).not.toHaveBeenCalled();
  });

  it('VendorTeamRolesTab calls mutateAsync for create, update, delete, and reset', async () => {
    const user = userEvent.setup();
    render(<VendorTeamRolesTab />);

    // Create
    await user.click(screen.getByRole('button', { name: 'สร้างบทบาท' }));
    await user.type(screen.getByLabelText('ชื่อบทบาท'), 'Vendor Custom');
    await user.click(screen.getByLabelText('ดูคำสั่งซื้อ'));
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockStoreMutations.create.mutateAsync).toHaveBeenCalledWith({
        name: 'Vendor Custom',
        permissionIds: ['admin.orders.read'],
      });
    });
    expect(mockStoreMutations.create.mutate).not.toHaveBeenCalled();

    // Update
    await user.click(screen.getAllByRole('button', { name: 'แก้ไข' })[1]);
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => {
      expect(mockStoreMutations.update.mutateAsync).toHaveBeenCalledWith({
        roleId: 'role-custom',
        input: { name: 'ผู้ช่วยออเดอร์', permissionIds: ['admin.orders.read'] },
      });
    });
    expect(mockStoreMutations.update.mutate).not.toHaveBeenCalled();

    // Delete
    await user.click(screen.getByRole('button', { name: 'ลบ' }));
    await user.type(screen.getByLabelText(/พิมพ์ "ลบบทบาทนี้"/), 'ลบบทบาทนี้');
    const confirmButtons = screen.getAllByRole('button', { name: 'ลบ' });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(mockStoreMutations.remove.mutateAsync).toHaveBeenCalledWith('role-custom');
    });
    expect(mockStoreMutations.remove.mutate).not.toHaveBeenCalled();

    // Reset preset
    await user.click(screen.getByRole('button', { name: 'รีเซ็ต' }));

    await waitFor(() => {
      expect(mockStoreMutations.resetPreset.mutateAsync).toHaveBeenCalledWith('role-preset');
    });
    expect(mockStoreMutations.resetPreset.mutate).not.toHaveBeenCalled();
  });
});
