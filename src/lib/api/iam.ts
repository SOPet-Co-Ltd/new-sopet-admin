import { executeMutation, executeQuery } from '@/lib/graphql/client';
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

export type IamRole = {
  id: string;
  name: string;
  isPreset: boolean;
  presetKey?: string | null;
  permissionIds: string[];
};

export type PermissionCatalog = {
  domain: string;
  sections: Array<{
    id: string;
    labelTh: string;
    permissions: Array<{ id: string; labelTh: string; descriptionTh?: string | null }>;
  }>;
};

export type MyPermissions = {
  isOwner: boolean;
  permissions: string[];
};

export async function fetchMyAdminPermissions(): Promise<MyPermissions> {
  const data = await executeQuery<{ myAdminPermissions: MyPermissions }>(
    MY_ADMIN_PERMISSIONS_QUERY,
  );
  return data.myAdminPermissions;
}

export async function fetchMyStorePermissions(storeId: string): Promise<MyPermissions> {
  const data = await executeQuery<{ myStorePermissions: MyPermissions }>(
    MY_STORE_PERMISSIONS_QUERY,
    { storeId },
  );
  return data.myStorePermissions;
}

export async function fetchAdminPermissionCatalog(): Promise<PermissionCatalog> {
  const data = await executeQuery<{ adminPermissionCatalog: PermissionCatalog }>(
    ADMIN_PERMISSION_CATALOG_QUERY,
  );
  return data.adminPermissionCatalog;
}

export async function fetchStorePermissionCatalog(): Promise<PermissionCatalog> {
  const data = await executeQuery<{ storePermissionCatalog: PermissionCatalog }>(
    STORE_PERMISSION_CATALOG_QUERY,
  );
  return data.storePermissionCatalog;
}

export async function fetchAdminRoles(): Promise<IamRole[]> {
  const data = await executeQuery<{ adminRoles: IamRole[] }>(ADMIN_ROLES_QUERY);
  return data.adminRoles;
}

export async function fetchStoreRoles(storeId: string): Promise<IamRole[]> {
  const data = await executeQuery<{ storeRoles: IamRole[] }>(STORE_ROLES_QUERY, { storeId });
  return data.storeRoles;
}

export async function createAdminRole(input: {
  name: string;
  permissionIds: string[];
}): Promise<IamRole> {
  const data = await executeMutation<{ createAdminRole: IamRole }>(CREATE_ADMIN_ROLE_MUTATION, {
    input,
  });
  return data.createAdminRole;
}

export async function updateAdminRole(
  roleId: string,
  input: { name: string; permissionIds: string[] },
): Promise<IamRole> {
  const data = await executeMutation<{ updateAdminRole: IamRole }>(UPDATE_ADMIN_ROLE_MUTATION, {
    roleId,
    input,
  });
  return data.updateAdminRole;
}

export async function deleteAdminRole(roleId: string): Promise<boolean> {
  const data = await executeMutation<{ deleteAdminRole: boolean }>(DELETE_ADMIN_ROLE_MUTATION, {
    roleId,
  });
  return data.deleteAdminRole;
}

export async function resetAdminRolePreset(roleId: string): Promise<IamRole> {
  const data = await executeMutation<{ resetAdminRolePreset: IamRole }>(
    RESET_ADMIN_ROLE_PRESET_MUTATION,
    { roleId },
  );
  return data.resetAdminRolePreset;
}

export async function createStoreRole(
  storeId: string | undefined,
  input: { name: string; permissionIds: string[] },
): Promise<IamRole> {
  const data = await executeMutation<{ createStoreRole: IamRole }>(CREATE_STORE_ROLE_MUTATION, {
    storeId,
    input,
  });
  return data.createStoreRole;
}

export async function updateStoreRole(
  storeId: string | undefined,
  roleId: string,
  input: { name: string; permissionIds: string[] },
): Promise<IamRole> {
  const data = await executeMutation<{ updateStoreRole: IamRole }>(UPDATE_STORE_ROLE_MUTATION, {
    storeId,
    roleId,
    input,
  });
  return data.updateStoreRole;
}

export async function deleteStoreRole(
  storeId: string | undefined,
  roleId: string,
): Promise<boolean> {
  const data = await executeMutation<{ deleteStoreRole: boolean }>(DELETE_STORE_ROLE_MUTATION, {
    storeId,
    roleId,
  });
  return data.deleteStoreRole;
}

export async function resetStoreRolePreset(
  storeId: string | undefined,
  roleId: string,
): Promise<IamRole> {
  const data = await executeMutation<{ resetStoreRolePreset: IamRole }>(
    RESET_STORE_ROLE_PRESET_MUTATION,
    { storeId, roleId },
  );
  return data.resetStoreRolePreset;
}
