'use client';

import { IamRolesPanel } from '@/components/iam/iam-roles-panel';
import {
  useStorePermissionCatalog,
  useStoreRoleMutations,
  useStoreRoles,
} from '@/hooks/useIamRoles';
import { useStorePermissions } from '@/hooks/usePermissions';

export function VendorTeamRolesTab() {
  const { hasPermission, isStoreOwner, isLoading: permissionsLoading } = useStorePermissions();
  const canManage = isStoreOwner || hasPermission('vendor.roles.manage');
  const canView = isStoreOwner || hasPermission('vendor.roles.read') || canManage;

  const rolesQuery = useStoreRoles(canView);
  const catalogQuery = useStorePermissionCatalog(canView);
  const mutations = useStoreRoleMutations();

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
      description="บทบาทของร้านนี้เท่านั้น"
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
