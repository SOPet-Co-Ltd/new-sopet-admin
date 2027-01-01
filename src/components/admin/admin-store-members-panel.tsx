'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { useRemoveStoreMember, useStoreMembersForStore } from '@/hooks/useTeam';
import { getErrorMessage } from '@/lib/api/errors';
import { labelMembershipRole, membershipRoleDescriptions } from '@/lib/i18n/th';

type AdminStoreMembersPanelProps = {
  storeId: string;
  ownerId?: string | null;
};

function roleBadgeClass(role: string): string {
  if (role === 'owner') return 'bg-brand-tint text-brand';
  if (role === 'manager') return 'bg-tertiary-tint text-tertiary-deep border-0';
  return 'border border-border bg-surface text-muted-foreground';
}

export function AdminStoreMembersPanel({ storeId, ownerId }: AdminStoreMembersPanelProps) {
  const { data: members = [], isLoading, error } = useStoreMembersForStore(storeId);
  const removeMutation = useRemoveStoreMember();

  const removingMemberId =
    removeMutation.isPending && typeof removeMutation.variables === 'object'
      ? removeMutation.variables.memberId
      : typeof removeMutation.variables === 'string'
        ? removeMutation.variables
        : undefined;

  return (
    <Card>
      <CardHeader className="space-y-1">
        <h2 className="font-display text-lg font-semibold text-balance text-ink">
          สมาชิกทีม ({isLoading ? '…' : members.length})
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          ดูรายชื่อสมาชิกและลบสมาชิกออกจากร้านค้านี้ได้ทันที (ไม่สามารถลบเจ้าของร้านได้)
        </p>
      </CardHeader>
      <CardBody className="space-y-3">
        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-18 animate-pulse rounded-lg border border-border bg-surface motion-reduce:animate-none" />
            <div className="h-18 animate-pulse rounded-lg border border-border bg-surface motion-reduce:animate-none" />
            <span className="sr-only">กำลังโหลด...</span>
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-danger">
            {getErrorMessage(error, 'โหลดรายชื่อสมาชิกไม่สำเร็จ')}
          </p>
        ) : members.length === 0 ? (
          <p className="text-sm text-pretty text-muted-foreground">ยังไม่มีสมาชิกในร้านค้านี้</p>
        ) : (
          <ul className="space-y-3">
            {members.map((member) => {
              const isOwnerMember =
                member.role === 'owner' || (ownerId != null && member.userId === ownerId);
              const displayName = member.fullName ?? member.email ?? member.id;
              const removing = removingMemberId === member.id;

              return (
                <li
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors duration-200 motion-reduce:transition-none"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-ink">{displayName}</p>
                      <Badge className={roleBadgeClass(member.role)}>
                        {labelMembershipRole(member.role)}
                      </Badge>
                    </div>
                    {member.email && member.fullName ? (
                      <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      {membershipRoleDescriptions[member.role] ?? labelMembershipRole(member.role)}
                    </p>
                  </div>

                  {!isOwnerMember ? (
                    <ConfirmDeleteButton
                      confirmLabel={member.email ?? member.fullName ?? member.id}
                      title="ลบสมาชิก"
                      description={`จะลบ ${displayName} ออกจากทีมร้านค้า — สมาชิกจะเข้าถึงร้านนี้ไม่ได้ทันที`}
                      disabled={removeMutation.isPending}
                      isDeleting={removing}
                      onConfirm={async () => {
                        await removeMutation.mutateAsync({ memberId: member.id, storeId });
                      }}
                    >
                      ลบออก
                    </ConfirmDeleteButton>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {removeMutation.isError ? (
          <p role="alert" className="text-sm text-danger">
            {getErrorMessage(removeMutation.error, 'ลบสมาชิกไม่สำเร็จ')}
          </p>
        ) : null}
      </CardBody>
    </Card>
  );
}
