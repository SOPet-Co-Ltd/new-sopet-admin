'use client';

import { IamRolesPanel } from '@/components/iam/iam-roles-panel';
import {
  useAdminPermissionCatalog,
  useAdminRoleMutations,
  useAdminRoles,
} from '@/hooks/useIamRoles';
import { useAdminPermissions } from '@/hooks/usePermissions';

export function AdminTeamRolesTab() {
  const { hasPermission, isOwner } = useAdminPermissions();
  const canManage = isOwner || hasPermission('admin.roles.manage');
  const canView = isOwner || hasPermission('admin.roles.read') || canManage;

  const { data: roles = [], isLoading: rolesLoading } = useAdminRoles();
  const { data: catalog } = useAdminPermissionCatalog();
  const mutations = useAdminRoleMutations();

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
