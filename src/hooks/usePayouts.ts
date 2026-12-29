'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getAdminStorePayoutSummary,
  getAdminStorePayouts,
  getPendingManualPayouts,
  cancelPayoutRequest,
  getStorePayoutSummary,
  getStorePayouts,
  rejectManualPayout,
  requestPayout,
  settleManualPayout,
  ADMIN_MANUAL_PAYOUT_PAGE_SIZE,
  PAYOUT_HISTORY_PAGE_SIZE,
} from '@/lib/api/payouts';
import { useIsStoreOwner } from '@/hooks/useMembershipRole';
import { queryKeys } from '@/lib/react-query/keys';

export function useStorePayoutSummary(enabled = true) {
  const { isOwner } = useIsStoreOwner();
  return useQuery({
    queryKey: queryKeys.payouts.vendorSummary(),
    queryFn: getStorePayoutSummary,
    enabled: enabled && isOwner,
  });
}

export function useStorePayouts(page = 1, enabled = true) {
  const { isOwner } = useIsStoreOwner();
  return useQuery({
    queryKey: queryKeys.payouts.vendorHistory(page),
    queryFn: () => getStorePayouts(page, PAYOUT_HISTORY_PAGE_SIZE),
    enabled: enabled && isOwner,
  });
}

export function useRequestPayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: requestPayout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.all });
    },
  });
}

export function useCancelPayoutRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelPayoutRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.all });
    },
  });
}

export function useAdminStorePayoutSummary(storeId: string) {
  return useQuery({
    queryKey: queryKeys.payouts.adminSummary(storeId),
    queryFn: () => getAdminStorePayoutSummary(storeId),
    enabled: !!storeId,
  });
}

export function useAdminStorePayouts(storeId: string, page = 1) {
  return useQuery({
    queryKey: queryKeys.payouts.adminHistory(storeId, page),
    queryFn: () => getAdminStorePayouts(storeId, page, PAYOUT_HISTORY_PAGE_SIZE),
    enabled: !!storeId,
  });
}

export function useSettleManualPayout(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input?: { payoutId?: string; notes?: string }) =>
      settleManualPayout({ storeId, payoutId: input?.payoutId, notes: input?.notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.adminSummary(storeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.adminHistory(storeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.pendingManual() });
    },
  });
}

export function useRejectManualPayout(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input?: { payoutId?: string; notes?: string }) =>
      rejectManualPayout({ storeId, payoutId: input?.payoutId, notes: input?.notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.adminSummary(storeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.adminHistory(storeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.pendingManual() });
    },
  });
}

export function usePendingManualPayouts(
  page = 1,
  limit = ADMIN_MANUAL_PAYOUT_PAGE_SIZE,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.payouts.pendingManual(
      page,
      limit === ADMIN_MANUAL_PAYOUT_PAGE_SIZE ? undefined : limit,
    ),
    queryFn: () => getPendingManualPayouts(page, limit),
    enabled,
  });
}

export function useSettleManualPayoutForQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { storeId: string; payoutId: string; notes?: string }) =>
      settleManualPayout(input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.pendingManual() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payouts.adminSummary(variables.storeId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payouts.adminHistory(variables.storeId),
      });
    },
  });
}

export function useRejectManualPayoutForQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { storeId: string; payoutId: string; notes?: string }) =>
      rejectManualPayout(input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payouts.pendingManual() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payouts.adminSummary(variables.storeId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payouts.adminHistory(variables.storeId),
      });
    },
  });
}
