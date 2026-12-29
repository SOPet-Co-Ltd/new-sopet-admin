'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminRole,
  createStoreRole,
  deleteAdminRole,
  deleteStoreRole,
  fetchAdminPermissionCatalog,
  fetchAdminRoles,
  fetchStorePermissionCatalog,
  fetchStoreRoles,
  resetAdminRolePreset,
  resetStoreRolePreset,
  updateAdminRole,
  updateStoreRole,
} from '@/lib/api/iam';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';

export function useAdminRoles(enabled = true) {
  return useQuery({
    queryKey: ['adminRoles'],
    queryFn: fetchAdminRoles,
    enabled,
  });
}

export function useStoreRoles(enabled = true) {
  const storeId = useVendorStoreId();
  return useQuery({
    queryKey: ['storeRoles', storeId],
    queryFn: () => fetchStoreRoles(storeId!),
    enabled: enabled && !!storeId,
  });
}

export function useAdminPermissionCatalog(enabled = true) {
  return useQuery({
    queryKey: ['adminPermissionCatalog'],
    queryFn: fetchAdminPermissionCatalog,
    enabled,
  });
}

export function useStorePermissionCatalog(enabled = true) {
  return useQuery({
    queryKey: ['storePermissionCatalog'],
    queryFn: fetchStorePermissionCatalog,
    enabled,
  });
}

export function useAdminRoleMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
    void queryClient.invalidateQueries({ queryKey: ['myAdminPermissions'] });
  };

  return {
    create: useMutation({
      mutationFn: createAdminRole,
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        roleId,
        input,
      }: {
        roleId: string;
        input: { name: string; permissionIds: string[] };
      }) => updateAdminRole(roleId, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: deleteAdminRole,
      onSuccess: invalidate,
    }),
    resetPreset: useMutation({
      mutationFn: resetAdminRolePreset,
      onSuccess: invalidate,
    }),
  };
}

export function useStoreRoleMutations() {
  const storeId = useVendorStoreId();
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['storeRoles', storeId] });
    void queryClient.invalidateQueries({ queryKey: ['myStorePermissions', storeId] });
  };

  return {
    create: useMutation({
      mutationFn: (input: { name: string; permissionIds: string[] }) =>
        createStoreRole(storeId, input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        roleId,
        input,
      }: {
        roleId: string;
        input: { name: string; permissionIds: string[] };
      }) => updateStoreRole(storeId, roleId, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (roleId: string) => deleteStoreRole(storeId, roleId),
      onSuccess: invalidate,
    }),
    resetPreset: useMutation({
      mutationFn: (roleId: string) => resetStoreRolePreset(storeId, roleId),
      onSuccess: invalidate,
    }),
  };
}
