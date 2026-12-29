import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ADMIN_PERMISSION_CATALOG_QUERY,
  ADMIN_ROLES_QUERY,
  CREATE_ADMIN_ROLE_MUTATION,
  CREATE_STORE_ROLE_MUTATION,
  DELETE_ADMIN_ROLE_MUTATION,
  DELETE_STORE_ROLE_MUTATION,
  MY_ADMIN_PERMISSIONS_QUERY,
  MY_STORE_PERMISSIONS_QUERY,
  RESET_ADMIN_ROLE_PRESET_MUTATION,
  RESET_STORE_ROLE_PRESET_MUTATION,
  STORE_PERMISSION_CATALOG_QUERY,
  STORE_ROLES_QUERY,
  UPDATE_ADMIN_ROLE_MUTATION,
  UPDATE_STORE_ROLE_MUTATION,
} from '@/lib/graphql/documents';

const mockExecuteQuery = vi.fn();
const mockExecuteMutation = vi.fn();

vi.mock('@/lib/graphql/client', () => ({
  executeQuery: (...args: unknown[]) => mockExecuteQuery(...args),
  executeMutation: (...args: unknown[]) => mockExecuteMutation(...args),
}));

import {
  createAdminRole,
  createStoreRole,
  deleteAdminRole,
  deleteStoreRole,
  fetchAdminPermissionCatalog,
  fetchAdminRoles,
  fetchMyAdminPermissions,
  fetchMyStorePermissions,
  fetchStorePermissionCatalog,
  fetchStoreRoles,
  resetAdminRolePreset,
  resetStoreRolePreset,
  updateAdminRole,
  updateStoreRole,
} from './iam';

const sampleRole = {
  id: 'role-1',
  name: 'Custom Role',
  isPreset: false,
  presetKey: null,
  permissionIds: ['admin.orders.read'],
};

const sampleCatalog = {
  domain: 'admin',
  sections: [],
};

const samplePermissions = {
  isOwner: false,
  permissions: ['admin.orders.read'],
};

describe('lib/api/iam', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('mutations use executeMutation', () => {
    it('createAdminRole calls executeMutation', async () => {
      const input = { name: 'Support', permissionIds: ['admin.orders.read'] };
      mockExecuteMutation.mockResolvedValue({ createAdminRole: sampleRole });

      const result = await createAdminRole(input);

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(CREATE_ADMIN_ROLE_MUTATION, { input });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('updateAdminRole calls executeMutation', async () => {
      const input = { name: 'Support Updated', permissionIds: ['admin.orders.read'] };
      mockExecuteMutation.mockResolvedValue({ updateAdminRole: sampleRole });

      const result = await updateAdminRole('role-1', input);

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(UPDATE_ADMIN_ROLE_MUTATION, {
        roleId: 'role-1',
        input,
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('deleteAdminRole calls executeMutation', async () => {
      mockExecuteMutation.mockResolvedValue({ deleteAdminRole: true });

      const result = await deleteAdminRole('role-1');

      expect(result).toBe(true);
      expect(mockExecuteMutation).toHaveBeenCalledWith(DELETE_ADMIN_ROLE_MUTATION, {
        roleId: 'role-1',
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('resetAdminRolePreset calls executeMutation', async () => {
      mockExecuteMutation.mockResolvedValue({ resetAdminRolePreset: sampleRole });

      const result = await resetAdminRolePreset('role-1');

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(RESET_ADMIN_ROLE_PRESET_MUTATION, {
        roleId: 'role-1',
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('createStoreRole calls executeMutation', async () => {
      const input = { name: 'Picker', permissionIds: ['vendor.orders.read'] };
      mockExecuteMutation.mockResolvedValue({ createStoreRole: sampleRole });

      const result = await createStoreRole('store-1', input);

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(CREATE_STORE_ROLE_MUTATION, {
        storeId: 'store-1',
        input,
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('updateStoreRole calls executeMutation', async () => {
      const input = { name: 'Picker Updated', permissionIds: ['vendor.orders.read'] };
      mockExecuteMutation.mockResolvedValue({ updateStoreRole: sampleRole });

      const result = await updateStoreRole('store-1', 'role-1', input);

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(UPDATE_STORE_ROLE_MUTATION, {
        storeId: 'store-1',
        roleId: 'role-1',
        input,
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('deleteStoreRole calls executeMutation', async () => {
      mockExecuteMutation.mockResolvedValue({ deleteStoreRole: true });

      const result = await deleteStoreRole('store-1', 'role-1');

      expect(result).toBe(true);
      expect(mockExecuteMutation).toHaveBeenCalledWith(DELETE_STORE_ROLE_MUTATION, {
        storeId: 'store-1',
        roleId: 'role-1',
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });

    it('resetStoreRolePreset calls executeMutation', async () => {
      mockExecuteMutation.mockResolvedValue({ resetStoreRolePreset: sampleRole });

      const result = await resetStoreRolePreset('store-1', 'role-1');

      expect(result).toEqual(sampleRole);
      expect(mockExecuteMutation).toHaveBeenCalledWith(RESET_STORE_ROLE_PRESET_MUTATION, {
        storeId: 'store-1',
        roleId: 'role-1',
      });
      expect(mockExecuteQuery).not.toHaveBeenCalled();
    });
  });

  describe('queries use executeQuery', () => {
    it('fetchMyAdminPermissions calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ myAdminPermissions: samplePermissions });

      const result = await fetchMyAdminPermissions();

      expect(result).toEqual(samplePermissions);
      expect(mockExecuteQuery).toHaveBeenCalledWith(MY_ADMIN_PERMISSIONS_QUERY);
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });

    it('fetchMyStorePermissions calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ myStorePermissions: samplePermissions });

      const result = await fetchMyStorePermissions('store-1');

      expect(result).toEqual(samplePermissions);
      expect(mockExecuteQuery).toHaveBeenCalledWith(MY_STORE_PERMISSIONS_QUERY, {
        storeId: 'store-1',
      });
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });

    it('fetchAdminPermissionCatalog calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ adminPermissionCatalog: sampleCatalog });

      const result = await fetchAdminPermissionCatalog();

      expect(result).toEqual(sampleCatalog);
      expect(mockExecuteQuery).toHaveBeenCalledWith(ADMIN_PERMISSION_CATALOG_QUERY);
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });

    it('fetchStorePermissionCatalog calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ storePermissionCatalog: sampleCatalog });

      const result = await fetchStorePermissionCatalog();

      expect(result).toEqual(sampleCatalog);
      expect(mockExecuteQuery).toHaveBeenCalledWith(STORE_PERMISSION_CATALOG_QUERY);
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });

    it('fetchAdminRoles calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ adminRoles: [sampleRole] });

      const result = await fetchAdminRoles();

      expect(result).toEqual([sampleRole]);
      expect(mockExecuteQuery).toHaveBeenCalledWith(ADMIN_ROLES_QUERY);
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });

    it('fetchStoreRoles calls executeQuery', async () => {
      mockExecuteQuery.mockResolvedValue({ storeRoles: [sampleRole] });

      const result = await fetchStoreRoles('store-1');

      expect(result).toEqual([sampleRole]);
      expect(mockExecuteQuery).toHaveBeenCalledWith(STORE_ROLES_QUERY, { storeId: 'store-1' });
      expect(mockExecuteMutation).not.toHaveBeenCalled();
    });
  });
});
