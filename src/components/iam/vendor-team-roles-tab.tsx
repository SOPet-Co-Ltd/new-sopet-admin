'use client';

import { IamRolesPanel } from '@/components/iam/iam-roles-panel';
import {
  useStorePermissionCatalog,
  useStoreRoleMutations,
  useStoreRoles,
} from '@/hooks/useIamRoles';
import { useStorePermissions } from '@/hooks/usePermissions';

export function VendorTeamRolesTab() {
  const { hasPermission, isStoreOwner } = useStorePermissions();
  const canManage = isStoreOwner || hasPermission('vendor.roles.manage');
  const canView = isStoreOwner || hasPermission('vendor.roles.read') || canManage;

  const { data: roles = [], isLoading: rolesLoading } = useStoreRoles();
  const { data: catalog } = useStorePermissionCatalog();
  const mutations = useStoreRoleMutations();

  if (!canView) {
    return <p className="text-sm text-muted-foreground">คุณไม่มีสิทธิ์ดูบทบาทและสิทธิ์</p>;
  }

  return (
    <IamRolesPanel
      roles={roles}
      catalog={catalog}
      canManage={canManage}
      isLoading={rolesLoading}
      isSaving={
        mutations.create.isPending ||
        mutations.update.isPending ||
        mutations.remove.isPending ||
        mutations.resetPreset.isPending
      }
      onCreate={(input) => mutations.create.mutate(input)}
      onUpdate={(roleId, input) => mutations.update.mutate({ roleId, input })}
      onDelete={(roleId) => mutations.remove.mutate(roleId)}
      onResetPreset={(roleId) => mutations.resetPreset.mutate(roleId)}
    />
  );
}
