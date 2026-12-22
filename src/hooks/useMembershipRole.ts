'use client';

import { useMemo } from 'react';
import { useMyStores } from '@/hooks/useMyStores';
import { useVendorStoreId } from '@/hooks/useVendorStoreId';
import { useStorePermissions } from '@/hooks/usePermissions';

export function useCurrentMembershipRole(): string | undefined {
  const storeId = useVendorStoreId();
  const { data: stores = [] } = useMyStores();

  const membershipRole = useMemo(() => {
    if (!storeId) return undefined;
    return stores.find((entry) => entry.store.id === storeId)?.membershipRole;
  }, [storeId, stores]);

  return membershipRole;
}

export function useIsStoreOwner() {
  const storeId = useVendorStoreId();
  const { data: stores = [], isLoading: storesLoading } = useMyStores();
  const { isStoreOwner, isLoading: permsLoading } = useStorePermissions();

  const membershipRole = useMemo(() => {
    if (!storeId) return undefined;
    return stores.find((entry) => entry.store.id === storeId)?.membershipRole;
  }, [storeId, stores]);

  return {
    isOwner: isStoreOwner || membershipRole === 'owner',
    membershipRole,
    isLoading: storesLoading || permsLoading,
  };
}

export function useIsStoreDeveloper() {
  const storeId = useVendorStoreId();
  const { data: stores = [], isLoading } = useMyStores();

  const membershipRole = useMemo(() => {
    if (!storeId) return undefined;
    return stores.find((entry) => entry.store.id === storeId)?.membershipRole;
  }, [storeId, stores]);

  return {
    isDeveloper: membershipRole === 'developer',
    membershipRole,
    isLoading,
  };
}

export function useCanManageStoreApi() {
  const storeId = useVendorStoreId();
  const { data: stores = [], isLoading: storesLoading } = useMyStores();
  const { hasPermission, isStoreOwner, isLoading: permsLoading } = useStorePermissions();

  const membershipRole = useMemo(() => {
    if (!storeId) return undefined;
    return stores.find((entry) => entry.store.id === storeId)?.membershipRole;
  }, [storeId, stores]);

  return {
    canManageApi:
      isStoreOwner ||
      hasPermission('vendor.api_keys.manage') ||
      membershipRole === 'owner' ||
      membershipRole === 'manager' ||
      membershipRole === 'developer',
    membershipRole,
    isLoading: storesLoading || permsLoading,
  };
}

export function useIsStoreManager() {
  const storeId = useVendorStoreId();
  const { data: stores = [], isLoading } = useMyStores();

  const membershipRole = useMemo(() => {
    if (!storeId) return undefined;
    return stores.find((entry) => entry.store.id === storeId)?.membershipRole;
  }, [storeId, stores]);

  return {
    isManager: membershipRole === 'owner' || membershipRole === 'manager',
    membershipRole,
    isLoading,
  };
}
