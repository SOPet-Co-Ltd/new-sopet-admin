'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptVendorInvitation,
  acceptVendorInvitationAsExistingUser,
  getMyPendingVendorInvitations,
  getPendingVendorInvitationIds,
  getPendingVendorInvitations,
  getVendorInvitationByToken,
  inviteVendor,
} from '@/lib/api/vendor-invitations';
import { applyAuthenticatedSession } from '@/lib/auth/apply-session';
import { resetSessionCaches } from '@/lib/auth-session';
import { queryKeys } from '@/lib/react-query/keys';
import type { InviteVendorInput, LoginResult } from '@/types';

export function useMyPendingVendorInvitations(enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.vendorInvitations.all, 'myPending'] as const,
    queryFn: getMyPendingVendorInvitations,
    enabled,
  });
}

export function usePendingVendorInvitations() {
  return useQuery({
    queryKey: queryKeys.vendorInvitations.pending(),
    queryFn: getPendingVendorInvitations,
  });
}

export function usePendingVendorInvitationIds(enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.vendorInvitations.pending(), 'ids'] as const,
    queryFn: getPendingVendorInvitationIds,
    enabled,
  });
}

export function useInviteVendor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteVendorInput) => inviteVendor(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vendorInvitations.all });
    },
  });
}

export function useVendorInvitationByToken(token: string) {
  return useQuery({
    queryKey: [...queryKeys.vendorInvitations.all, 'byToken', token] as const,
    queryFn: () => getVendorInvitationByToken(token),
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptVendorInvitationAsExistingUser() {
  const queryClient = useQueryClient();
  return useMutation<LoginResult, Error, string>({
    mutationFn: acceptVendorInvitationAsExistingUser,
    onSuccess: async (result) => {
      await applyAuthenticatedSession(result.user);
      resetSessionCaches(queryClient);
    },
  });
}

export function useAcceptVendorInvitation() {
  const queryClient = useQueryClient();
  return useMutation<LoginResult, Error, { token: string; password: string; fullName: string }>({
    mutationFn: acceptVendorInvitation,
    onSuccess: async (result) => {
      await applyAuthenticatedSession(result.user);
      resetSessionCaches(queryClient);
    },
  });
}
