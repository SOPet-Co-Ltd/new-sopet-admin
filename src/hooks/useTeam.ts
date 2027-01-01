'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptStoreInvitation,
  acceptStoreMemberInvitation,
  declineStoreInvitation,
  getMyPendingStoreInvitations,
  getStoreInvitationByToken,
  getStoreInvitations,
  getStoreMembers,
  inviteStoreMember,
  removeStoreMember,
  revokeStoreInvitation,
  updateStoreMemberRole,
} from '@/lib/api/team';
import { applyAuthenticatedSession } from '@/lib/auth/apply-session';
import { resetSessionCaches } from '@/lib/auth-session';
import { queryKeys } from '@/lib/react-query/keys';
import type { InviteStoreMemberInput, LoginResult } from '@/types';

export function useStoreMembers(storeId?: string) {
  return useQuery({
    queryKey: queryKeys.team.members(storeId),
    queryFn: () => getStoreMembers(storeId),
  });
}

export function useStoreMembersForStore(storeId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.members(storeId),
    queryFn: () => getStoreMembers(storeId),
    enabled: enabled && Boolean(storeId),
  });
}

export function useStoreInvitations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.invitations(),
    queryFn: getStoreInvitations,
    enabled,
  });
}

export function useMyPendingStoreInvitations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.myPendingInvitations(),
    queryFn: getMyPendingStoreInvitations,
    enabled,
  });
}

export function useInviteStoreMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteStoreMemberInput) => inviteStoreMember(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.all });
    },
  });
}

export function useUpdateStoreMemberRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: string }) =>
      updateStoreMemberRole(memberId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.members() });
    },
  });
}

export function useRemoveStoreMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: string | { memberId: string; storeId?: string }) => {
      if (typeof payload === 'string') {
        return removeStoreMember(payload);
      }
      return removeStoreMember(payload.memberId, payload.storeId);
    },
    onSuccess: (_data, payload) => {
      const storeId = typeof payload === 'string' ? undefined : payload.storeId;
      queryClient.invalidateQueries({ queryKey: queryKeys.team.members(storeId) });
    },
  });
}

export function useRevokeStoreInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => revokeStoreInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.invitations() });
    },
  });
}

export function useAcceptStoreInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => acceptStoreInvitation(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stores.myStores() });
      queryClient.invalidateQueries({ queryKey: queryKeys.team.all });
    },
  });
}

export function useDeclineStoreInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => declineStoreInvitation(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.team.myPendingInvitations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.team.all });
    },
  });
}

export function useStoreInvitationPreview(token: string) {
  return useQuery({
    queryKey: queryKeys.team.invitationPreview(token),
    queryFn: () => getStoreInvitationByToken(token),
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptStoreMemberInvitation() {
  const queryClient = useQueryClient();

  return useMutation<LoginResult, Error, { token: string; password: string; fullName: string }>({
    mutationFn: acceptStoreMemberInvitation,
    onSuccess: async (result) => {
      await applyAuthenticatedSession(result.user);
      resetSessionCaches(queryClient);
    },
  });
}
