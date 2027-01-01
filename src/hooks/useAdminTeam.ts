'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptAdminInvitation,
  acceptAdminInvitationAsExistingUser,
  getAdminInvitationByToken,
  getAdminTeamMembers,
  getMyPendingAdminInvitations,
  getPendingAdminInvitations,
  inviteAdmin,
  removeAdminMember,
  revokeAdminInvitation,
  setAdminActive,
} from '@/lib/api/adminTeam';
import { applyAuthenticatedSession } from '@/lib/auth/apply-session';
import { resetSessionCaches } from '@/lib/auth-session';
import { queryKeys } from '@/lib/react-query/keys';
import type { InviteAdminInput, LoginResult } from '@/types';

export function useAdminTeamMembers() {
  return useQuery({
    queryKey: queryKeys.adminTeam.members(),
    queryFn: getAdminTeamMembers,
  });
}

export function useMyPendingAdminInvitations(enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.adminTeam.all, 'myPending'] as const,
    queryFn: getMyPendingAdminInvitations,
    enabled,
  });
}

export function usePendingAdminInvitations() {
  return useQuery({
    queryKey: queryKeys.adminTeam.invitations(),
    queryFn: getPendingAdminInvitations,
  });
}

export function useInviteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteAdminInput) => inviteAdmin(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminTeam.all });
    },
  });
}

export function useRevokeAdminInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => revokeAdminInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminTeam.invitations() });
    },
  });
}

export function useSetAdminActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      setAdminActive(userId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminTeam.members() });
    },
  });
}

export function useRemoveAdminMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeAdminMember(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminTeam.members() });
    },
  });
}

export function useAdminInvitationByToken(token: string) {
  return useQuery({
    queryKey: queryKeys.adminTeam.invitationByToken(token),
    queryFn: () => getAdminInvitationByToken(token),
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptAdminInvitationAsExistingUser() {
  const queryClient = useQueryClient();
  return useMutation<LoginResult, Error, string>({
    mutationFn: acceptAdminInvitationAsExistingUser,
    onSuccess: async (result) => {
      await applyAuthenticatedSession(result.user);
      resetSessionCaches(queryClient);
    },
  });
}

export function useAcceptAdminInvitation() {
  const queryClient = useQueryClient();
  return useMutation<LoginResult, Error, { token: string; password: string; fullName: string }>({
    mutationFn: acceptAdminInvitation,
    onSuccess: async (result) => {
      await applyAuthenticatedSession(result.user);
      resetSessionCaches(queryClient);
    },
  });
}
