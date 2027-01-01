import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  ACCEPT_ADMIN_INVITATION,
  ACCEPT_ADMIN_INVITATION_EXISTING,
  ADMIN_INVITATION_BY_TOKEN_QUERY,
  ADMIN_TEAM_MEMBERS_QUERY,
  INVITE_ADMIN,
  MY_PENDING_ADMIN_INVITATIONS_QUERY,
  PENDING_ADMIN_INVITATIONS_QUERY,
  REMOVE_ADMIN_MEMBER,
  REVOKE_ADMIN_INVITATION,
  SET_ADMIN_ACTIVE,
} from '@/lib/graphql/documents';
import { mapUser } from '@/lib/graphql/mappers';
import type { AdminInvitation, AdminTeamMember, InviteAdminInput, LoginResult } from '@/types';

export function getAdminTeamMembers(): Promise<AdminTeamMember[]> {
  return executeQuery<{ adminTeamMembers: AdminTeamMember[] }>(ADMIN_TEAM_MEMBERS_QUERY).then(
    (data) => data.adminTeamMembers,
  );
}

export interface MyPendingAdminInvitation {
  id: string;
  email: string;
  role: string;
  token: string;
  expiresAt: string;
}

export function getMyPendingAdminInvitations(): Promise<MyPendingAdminInvitation[]> {
  return executeQuery<{ myPendingAdminInvitations: MyPendingAdminInvitation[] }>(
    MY_PENDING_ADMIN_INVITATIONS_QUERY,
  ).then((data) => data.myPendingAdminInvitations);
}

export function getPendingAdminInvitations(): Promise<AdminInvitation[]> {
  return executeQuery<{ pendingAdminInvitations: AdminInvitation[] }>(
    PENDING_ADMIN_INVITATIONS_QUERY,
  ).then((data) => data.pendingAdminInvitations);
}

export function inviteAdmin(input: InviteAdminInput): Promise<AdminInvitation> {
  return executeMutation<{ inviteAdmin: AdminInvitation }>(INVITE_ADMIN, { input }).then(
    (data) => data.inviteAdmin,
  );
}

export function revokeAdminInvitation(invitationId: string): Promise<AdminInvitation> {
  return executeMutation<{ revokeAdminInvitation: AdminInvitation }>(REVOKE_ADMIN_INVITATION, {
    invitationId,
  }).then((data) => data.revokeAdminInvitation);
}

export function setAdminActive(userId: string, isActive: boolean): Promise<AdminTeamMember> {
  return executeMutation<{ setAdminActive: AdminTeamMember }>(SET_ADMIN_ACTIVE, {
    userId,
    isActive,
  }).then((data) => data.setAdminActive);
}

export function removeAdminMember(userId: string): Promise<boolean> {
  return executeMutation<{ removeAdminMember: boolean }>(REMOVE_ADMIN_MEMBER, {
    userId,
  }).then((data) => data.removeAdminMember);
}

export function getAdminInvitationByToken(token: string): Promise<AdminInvitation> {
  return executeQuery<{ getAdminInvitationByToken: AdminInvitation }>(
    ADMIN_INVITATION_BY_TOKEN_QUERY,
    { token },
  ).then((data) => data.getAdminInvitationByToken);
}

export function acceptAdminInvitation(input: {
  token: string;
  password: string;
  fullName: string;
}): Promise<LoginResult> {
  return executeMutation<{
    acceptAdminInvitation: {
      tokens: { accessToken: string | null; refreshToken: string | null };
      user: Parameters<typeof mapUser>[0];
    };
  }>(ACCEPT_ADMIN_INVITATION, { input }).then((data) => ({
    accessToken: data.acceptAdminInvitation.tokens.accessToken,
    refreshToken: data.acceptAdminInvitation.tokens.refreshToken,
    user: mapUser(data.acceptAdminInvitation.user),
  }));
}

export function acceptAdminInvitationAsExistingUser(token: string): Promise<LoginResult> {
  return executeMutation<{
    acceptAdminInvitationAsExistingUser: {
      tokens: { accessToken: string | null; refreshToken: string | null };
      user: Parameters<typeof mapUser>[0] & { storeId?: string | null };
    };
  }>(ACCEPT_ADMIN_INVITATION_EXISTING, { token }).then((data) => ({
    accessToken: data.acceptAdminInvitationAsExistingUser.tokens.accessToken,
    refreshToken: data.acceptAdminInvitationAsExistingUser.tokens.refreshToken,
    user: mapUser(
      data.acceptAdminInvitationAsExistingUser.user,
      data.acceptAdminInvitationAsExistingUser.user.storeId ?? undefined,
    ),
  }));
}
