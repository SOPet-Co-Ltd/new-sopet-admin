import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  ACCEPT_VENDOR_INVITATION,
  ACCEPT_VENDOR_INVITATION_EXISTING,
  GET_VENDOR_INVITATION_BY_TOKEN,
  INVITE_VENDOR,
  MY_PENDING_VENDOR_INVITATIONS_QUERY,
  PENDING_VENDOR_INVITATION_IDS_QUERY,
  PENDING_VENDOR_INVITATIONS_QUERY,
} from '@/lib/graphql/documents';
import { mapUser, mapVendorInvitation } from '@/lib/graphql/mappers';
import type { InviteVendorInput, LoginResult, VendorInvitation } from '@/types';

type GqlVendorInvitation = Parameters<typeof mapVendorInvitation>[0];

export function getMyPendingVendorInvitations(): Promise<VendorInvitation[]> {
  return executeQuery<{ myPendingVendorInvitations: GqlVendorInvitation[] }>(
    MY_PENDING_VENDOR_INVITATIONS_QUERY,
  ).then((data) => data.myPendingVendorInvitations.map(mapVendorInvitation));
}

export function getPendingVendorInvitations(): Promise<VendorInvitation[]> {
  return executeQuery<{ pendingVendorInvitations: GqlVendorInvitation[] }>(
    PENDING_VENDOR_INVITATIONS_QUERY,
  ).then((data) => data.pendingVendorInvitations.map(mapVendorInvitation));
}

export function getPendingVendorInvitationIds(): Promise<Array<{ id: string }>> {
  return executeQuery<{ pendingVendorInvitations: Array<{ id: string }> }>(
    PENDING_VENDOR_INVITATION_IDS_QUERY,
  ).then((data) => data.pendingVendorInvitations);
}

export function inviteVendor(input: InviteVendorInput): Promise<VendorInvitation> {
  return executeMutation<{ inviteVendor: GqlVendorInvitation }>(INVITE_VENDOR, {
    input,
  }).then((data) => mapVendorInvitation(data.inviteVendor));
}

export interface VendorInvitationPreview {
  email: string;
  status: string;
  expiresAt: string;
  userExists: boolean;
}

export function getVendorInvitationByToken(token: string): Promise<VendorInvitationPreview> {
  return executeQuery<{ getVendorInvitationByToken: VendorInvitationPreview }>(
    GET_VENDOR_INVITATION_BY_TOKEN,
    { token },
  ).then((data) => data.getVendorInvitationByToken);
}

export function acceptVendorInvitationAsExistingUser(token: string): Promise<LoginResult> {
  return executeMutation<{
    acceptVendorInvitationAsExistingUser: {
      tokens: { accessToken: string | null; refreshToken: string | null };
      user: Parameters<typeof mapUser>[0] & { storeId?: string | null };
    };
  }>(ACCEPT_VENDOR_INVITATION_EXISTING, { token }).then((data) => ({
    accessToken: data.acceptVendorInvitationAsExistingUser.tokens.accessToken,
    refreshToken: data.acceptVendorInvitationAsExistingUser.tokens.refreshToken,
    user: mapUser(
      data.acceptVendorInvitationAsExistingUser.user,
      data.acceptVendorInvitationAsExistingUser.user.storeId ?? undefined,
    ),
  }));
}

export function acceptVendorInvitation(input: {
  token: string;
  password: string;
  fullName: string;
}): Promise<LoginResult> {
  return executeMutation<{
    acceptVendorInvitation: {
      tokens: { accessToken: string | null; refreshToken: string | null };
      user: Parameters<typeof mapUser>[0];
    };
  }>(ACCEPT_VENDOR_INVITATION, { input }).then((data) => ({
    accessToken: data.acceptVendorInvitation.tokens.accessToken,
    refreshToken: data.acceptVendorInvitation.tokens.refreshToken,
    user: mapUser(data.acceptVendorInvitation.user),
  }));
}
