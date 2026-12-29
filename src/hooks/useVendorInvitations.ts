'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptVendorInvitation,
  getPendingVendorInvitationIds,
  getPendingVendorInvitations,
  inviteVendor,
} from '@/lib/api/vendor-invitations';
import { applyAuthenticatedSession } from '@/lib/auth/apply-session';
import { resetSessionCaches } from '@/lib/auth-session';
import { queryKeys } from '@/lib/react-query/keys';
import type { InviteVendorInput, LoginResult } from '@/types';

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
