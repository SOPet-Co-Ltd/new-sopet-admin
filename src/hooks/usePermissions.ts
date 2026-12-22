'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchMyAdminPermissions, fetchMyStorePermissions } from '@/lib/api/iam';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';
import { useCurrentUser } from '@/hooks/useAuth';

const ADMIN_PERMISSIONS_KEY = ['myAdminPermissions'];
const STORE_PERMISSIONS_KEY = ['myStorePermissions'];

export function useAdminPermissions() {
  const { user } = useCurrentUser();
  const enabled =
    user?.role === 'admin' || user?.role === 'admin_staff' || user?.role === 'marketing';

  const query = useQuery({
    queryKey: ADMIN_PERMISSIONS_KEY,
    queryFn: fetchMyAdminPermissions,
    enabled: !!enabled,
    staleTime: 60_000,
  });

  const permissionSet = useMemo(
    () => new Set(query.data?.permissions ?? []),
    [query.data?.permissions],
  );

  const isOwner = query.data?.isOwner ?? user?.role === 'admin';

  const hasPermission = (id: string) => isOwner || permissionSet.has(id);

  return {
    ...query,
    isOwner,
    permissionSet,
    hasPermission,
  };
}

export function useStorePermissions() {
  const storeId = useVendorStoreId();
  const { user } = useCurrentUser();
  const enabled = !!storeId && user?.role === 'vendor';

  const query = useQuery({
    queryKey: [...STORE_PERMISSIONS_KEY, storeId],
    queryFn: () => fetchMyStorePermissions(storeId!),
    enabled,
    staleTime: 60_000,
  });

  const permissionSet = useMemo(
    () => new Set(query.data?.permissions ?? []),
    [query.data?.permissions],
  );

  const isStoreOwner = query.data?.isOwner ?? false;

  const hasPermission = (id: string) => isStoreOwner || permissionSet.has(id);

  return {
    ...query,
    isStoreOwner,
    permissionSet,
    hasPermission,
  };
}
