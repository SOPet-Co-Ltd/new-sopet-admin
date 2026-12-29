'use client';

import { IamRolesPanel } from '@/components/iam/iam-roles-panel';
import {
  useAdminPermissionCatalog,
  useAdminRoleMutations,
  useAdminRoles,
} from '@/hooks/useIamRoles';
import { useAdminPermissions } from '@/hooks/usePermissions';

export function AdminTeamRolesTab() {
  const { hasPermission, isOwner, isLoading: permissionsLoading } = useAdminPermissions();
  const canManage = isOwner || hasPermission('admin.roles.manage');
  const canView = isOwner || hasPermission('admin.roles.read') || canManage;

  const rolesQuery = useAdminRoles(canView);
  const catalogQuery = useAdminPermissionCatalog(canView);
  const mutations = useAdminRoleMutations();

  if (permissionsLoading && !canView) {
    return <p className="text-sm text-muted-foreground">กำลังโหลด...</p>;
  }

  if (!canView) {
    return <p className="text-sm text-muted-foreground">คุณไม่มีสิทธิ์ดูบทบาทและสิทธิ์</p>;
  }

  return (
    <IamRolesPanel
      roles={rolesQuery.data ?? []}
      catalog={catalogQuery.data}
      canManage={canManage}
      isLoading={rolesQuery.isLoading}
      loadError={rolesQuery.error}
      onRetryLoad={() => void rolesQuery.refetch()}
      isCatalogLoading={catalogQuery.isLoading}
      catalogError={catalogQuery.error}
      onRetryCatalog={() => void catalogQuery.refetch()}
      isSaving={
        mutations.create.isPending ||
        mutations.update.isPending ||
        mutations.remove.isPending ||
        mutations.resetPreset.isPending
      }
      onCreate={(input) => mutations.create.mutateAsync(input)}
      onUpdate={(roleId, input) => mutations.update.mutateAsync({ roleId, input })}
      onDelete={(roleId) => mutations.remove.mutateAsync(roleId)}
      onResetPreset={(roleId) => mutations.resetPreset.mutateAsync(roleId)}
    />
  );
}
