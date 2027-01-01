'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { ConfirmDeleteButton } from '@/components/ui/confirm-delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, PageHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCurrentUser } from '@/hooks/useAuth';
import {
  useAdminTeamMembers,
  useInviteAdmin,
  usePendingAdminInvitations,
  useRemoveAdminMember,
  useRevokeAdminInvitation,
  useSetAdminActive,
} from '@/hooks/useAdminTeam';
import { getErrorMessage } from '@/lib/api/errors';
import { adminInviteRoleDescriptions, labelInvitationStatus, labelUserRole } from '@/lib/i18n/th';
import { inviteAdminSchema, type InviteAdminFormValues } from '@/lib/validations';
import { AdminTeamRolesTab } from '@/components/iam/admin-team-roles-tab';
import { useAdminPermissions } from '@/hooks/usePermissions';
import { useAdminRoles } from '@/hooks/useIamRoles';
import type { InviteAdminInput } from '@/types';

function ListRowSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="h-18 animate-pulse rounded-lg border border-border bg-surface motion-reduce:animate-none"
        />
      ))}
      <span className="sr-only">กำลังโหลด...</span>
    </div>
  );
}

function invitationStatusBadge(status: string): { label: string; className: string } {
  const label = labelInvitationStatus(status);
  if (status === 'pending') {
    return { label, className: 'bg-warning-bg text-warning-text' };
  }
  if (status === 'accepted') {
    return { label, className: 'bg-success-bg text-success' };
  }
  return { label, className: 'border border-border bg-surface text-muted-foreground' };
}

function memberStatusBadge(isActive: boolean): { label: string; className: string } {
  if (isActive) {
    return { label: 'ใช้งานอยู่', className: 'bg-success-bg text-success' };
  }
  return { label: 'ปิดใช้งาน', className: 'border border-border bg-surface text-muted-foreground' };
}

function formatInviteExpiry(value: string): string {
  return new Date(value).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminTeamPage() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') === 'roles' ? 'roles' : 'team';
  const { isOwner, hasPermission } = useAdminPermissions();
  const canRemoveAdmin = isOwner || hasPermission('admin.team.remove');
  const canViewRoles =
    isOwner || hasPermission('admin.roles.read') || hasPermission('admin.roles.manage');
  const { data: iamRoles = [] } = useAdminRoles(canViewRoles);
  const { user: currentUser } = useCurrentUser();
  const { data: members = [], isLoading: membersLoading } = useAdminTeamMembers();
  const { data: invitations = [], isLoading: invitationsLoading } = usePendingAdminInvitations();
  const inviteMutation = useInviteAdmin();
  const revokeMutation = useRevokeAdminInvitation();
  const setActiveMutation = useSetAdminActive();
  const removeMemberMutation = useRemoveAdminMember();

  const form = useForm<InviteAdminFormValues>({
    resolver: zodResolver(inviteAdminSchema),
    defaultValues: { email: '', role: 'admin' },
  });

  const invitePending = inviteMutation.isPending;
  const inviteRole = form.watch('role');

  async function onInvite(values: InviteAdminFormValues) {
    const input: InviteAdminInput = { email: values.email };
    if (values.role === 'admin') {
      input.role = 'admin';
    } else if (values.role === 'marketing') {
      input.role = 'marketing';
      const preset = iamRoles.find((r) => r.presetKey === 'marketing');
      if (preset) input.adminRoleId = preset.id;
    } else if (values.role === 'staff' && values.adminRoleId) {
      input.role = 'marketing';
      input.adminRoleId = values.adminRoleId;
    }
    try {
      await inviteMutation.mutateAsync(input);
      form.reset({ email: '', role: 'admin' });
    } catch {
      // surfaced via mutation state
    }
  }

  const pendingInvites = invitations.filter((invitation) => invitation.status === 'pending');

  return (
    <div className="space-y-6">
      <PageHeader
        title="ทีมผู้ดูแล"
        description="เชิญผู้ดูแล เปิด/ปิดการใช้งาน และยกเลิกคำเชิญที่ยังไม่ตอบรับ"
      />

      <div className="flex gap-2 border-b border-border pb-1">
        <Link
          href="/admin/team"
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            activeTab === 'team'
              ? 'bg-brand-tint text-brand'
              : 'text-muted-foreground hover:text-ink'
          }`}
        >
          สมาชิก
        </Link>
        {canViewRoles ? (
          <Link
            href="/admin/team?tab=roles"
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              activeTab === 'roles'
                ? 'bg-brand-tint text-brand'
                : 'text-muted-foreground hover:text-ink'
            }`}
          >
            บทบาทและสิทธิ์
          </Link>
        ) : null}
      </div>

      {activeTab === 'roles' ? <AdminTeamRolesTab /> : null}

      {activeTab === 'team' ? (
        <>
          <Card>
            <CardHeader className="space-y-1">
              <h2 className="font-display font-medium text-balance text-ink">เชิญผู้ดูแลใหม่</h2>
              <p className="text-sm text-pretty text-muted-foreground">
                ส่งคำเชิญทางอีเมล — ผู้รับต้องตั้งรหัสผ่านและเข้าสู่ระบบก่อนจึงจะเป็นผู้ดูแล
              </p>
            </CardHeader>
            <CardBody className="space-y-5">
              <form
                onSubmit={form.handleSubmit(onInvite)}
                className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-start"
                noValidate
              >
                <div>
                  <Label htmlFor="invite-admin-email" required>
                    อีเมล
                  </Label>
                  <Input
                    id="invite-admin-email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@example.com"
                    disabled={invitePending}
                    aria-invalid={!!form.formState.errors.email}
                    aria-describedby={
                      form.formState.errors.email ? 'invite-admin-email-error' : undefined
                    }
                    {...form.register('email')}
                    className="mt-1.5"
                  />
                  {form.formState.errors.email ? (
                    <p
                      id="invite-admin-email-error"
                      role="alert"
                      className="mt-1 text-xs text-danger"
                    >
                      {form.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="invite-admin-role" required>
                    บทบาท
                  </Label>
                  <Controller
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={invitePending}
                        >
                          <SelectTrigger id="invite-admin-role" className="mt-1.5">
                            <SelectValue placeholder="เลือกบทบาท" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">เจ้าของแพลตฟอร์ม</SelectItem>
                            <SelectItem value="marketing">การตลาด (ค่าเริ่มต้น)</SelectItem>
                            <SelectItem value="staff">บทบาทกำหนดเอง</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="mt-1.5 text-xs text-pretty text-muted-foreground">
                          {adminInviteRoleDescriptions[field.value] ??
                            'เลือกบทบาทที่กำหนดสิทธิ์แบบละเอียด'}
                        </p>
                      </>
                    )}
                  />
                </div>
                {inviteRole === 'staff' ? (
                  <div className="sm:col-span-3">
                    <Label htmlFor="invite-admin-role-id" required>
                      บทบาท IAM
                    </Label>
                    <Controller
                      control={form.control}
                      name="adminRoleId"
                      render={({ field }) => (
                        <Select
                          value={field.value ?? ''}
                          onValueChange={field.onChange}
                          disabled={invitePending}
                        >
                          <SelectTrigger id="invite-admin-role-id" className="mt-1.5">
                            <SelectValue placeholder="เลือกบทบาท" />
                          </SelectTrigger>
                          <SelectContent>
                            {iamRoles.map((role) => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.name}
                                {role.isPreset ? ' (ค่าเริ่มต้น)' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                ) : null}
                <div className="flex sm:pt-6.5">
                  <Button
                    type="submit"
                    className="w-full sm:w-auto"
                    disabled={invitePending}
                    aria-busy={invitePending}
                  >
                    {invitePending ? 'กำลังส่ง...' : 'ส่งคำเชิญ'}
                  </Button>
                </div>
              </form>

              {inviteMutation.isError ? (
                <p role="alert" className="text-sm text-danger">
                  {getErrorMessage(inviteMutation.error, 'ส่งคำเชิญไม่สำเร็จ')}
                </p>
              ) : null}

              <div className="space-y-2 rounded-lg bg-surface px-4 py-3">
                <Badge className="border-0 bg-brand-tint text-brand">สิทธิ์ตามบทบาท</Badge>
                <p className="text-xs text-pretty text-muted-foreground">
                  {adminInviteRoleDescriptions.admin}
                </p>
                <p className="text-xs text-pretty text-muted-foreground">
                  {adminInviteRoleDescriptions.marketing}
                </p>
                <p className="text-xs text-pretty text-muted-foreground">
                  ปิดใช้งานจะทำให้ผู้ดูแลเข้าสู่ระบบไม่ได้ — ไม่ลบบัญชี
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display font-medium text-balance text-ink">
                ผู้ดูแลระบบ ({membersLoading ? '…' : members.length})
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              {membersLoading ? (
                <ListRowSkeleton rows={2} />
              ) : members.length === 0 ? (
                <p className="text-sm text-pretty text-muted-foreground">
                  ยังไม่มีผู้ดูแลระบบ — ส่งคำเชิญด้านบนเพื่อเพิ่มทีม
                </p>
              ) : (
                <ul className="space-y-3">
                  {members.map((member) => {
                    const isSelf = member.id === currentUser?.id;
                    const displayName = member.fullName || member.email;
                    const statusBadge = memberStatusBadge(member.isActive);
                    const togglingActive =
                      setActiveMutation.isPending &&
                      setActiveMutation.variables?.userId === member.id;
                    const removing =
                      removeMemberMutation.isPending &&
                      removeMemberMutation.variables === member.id;

                    return (
                      <li
                        key={member.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors duration-200 motion-reduce:transition-none"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium text-ink">{displayName}</p>
                            <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                            <Badge className="border border-border bg-surface text-muted-foreground">
                              {labelUserRole(member.role)}
                            </Badge>
                            {isSelf ? (
                              <Badge className="border-0 bg-brand-tint text-brand">คุณ</Badge>
                            ) : null}
                          </div>
                          {member.fullName ? (
                            <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                          ) : null}
                        </div>
                        {!isSelf ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={
                                togglingActive ||
                                setActiveMutation.isPending ||
                                removeMemberMutation.isPending
                              }
                              aria-busy={togglingActive}
                              onClick={() =>
                                setActiveMutation.mutate({
                                  userId: member.id,
                                  isActive: !member.isActive,
                                })
                              }
                            >
                              {member.isActive ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                            </Button>
                            {canRemoveAdmin ? (
                              <ConfirmDeleteButton
                                confirmLabel={member.email}
                                title="ลบสมาชิกทีมผู้ดูแล"
                                description={`จะลบ ${displayName} ออกจากทีมผู้ดูแล — สมาชิกจะเข้าถึงระบบผู้ดูแลไม่ได้ทันที (หากมีบัญชีผู้ขายจะยังคงใช้งานร้านค้าได้)`}
                                disabled={
                                  togglingActive ||
                                  setActiveMutation.isPending ||
                                  removeMemberMutation.isPending
                                }
                                isDeleting={removing}
                                onConfirm={async () => {
                                  await removeMemberMutation.mutateAsync(member.id);
                                }}
                              >
                                ลบออก
                              </ConfirmDeleteButton>
                            ) : null}
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
              {setActiveMutation.isError ? (
                <p role="alert" className="text-sm text-danger">
                  {getErrorMessage(setActiveMutation.error, 'เปลี่ยนสถานะผู้ดูแลไม่สำเร็จ')}
                </p>
              ) : null}
              {removeMemberMutation.isError ? (
                <p role="alert" className="text-sm text-danger">
                  {getErrorMessage(removeMemberMutation.error, 'ลบสมาชิกทีมผู้ดูแลไม่สำเร็จ')}
                </p>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="space-y-1">
              <h2 className="font-display font-medium text-balance text-ink">
                คำเชิญที่รอตอบรับ
                {!invitationsLoading && pendingInvites.length > 0
                  ? ` (${pendingInvites.length})`
                  : null}
              </h2>
              <p className="text-sm text-pretty text-muted-foreground">
                ยกเลิกได้ก่อนที่ผู้รับจะตอบรับคำเชิญ
              </p>
            </CardHeader>
            <CardBody className="space-y-3">
              {invitationsLoading ? (
                <ListRowSkeleton rows={1} />
              ) : invitations.length === 0 ? (
                <p className="text-sm text-pretty text-muted-foreground">
                  ยังไม่มีคำเชิญค้างอยู่ — ส่งคำเชิญด้านบนเพื่อเชิญผู้ดูแล
                </p>
              ) : (
                <ul className="space-y-3">
                  {invitations.map((invitation) => {
                    const statusBadge = invitationStatusBadge(invitation.status);
                    const revoking =
                      revokeMutation.isPending && revokeMutation.variables === invitation.id;

                    return (
                      <li
                        key={invitation.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors duration-200 motion-reduce:transition-none"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium text-ink">{invitation.email}</p>
                            <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            หมดอายุ {formatInviteExpiry(invitation.expiresAt)}
                          </p>
                        </div>
                        {invitation.status === 'pending' ? (
                          <ConfirmDeleteButton
                            confirmLabel={invitation.email}
                            title="ยกเลิกคำเชิญ"
                            confirmButtonLabel="ยกเลิก"
                            description={`จะยกเลิกคำเชิญไปยัง ${invitation.email} — ลิงก์เชิญจะใช้ไม่ได้ทันที`}
                            disabled={revokeMutation.isPending}
                            isDeleting={revoking}
                            onConfirm={async () => {
                              await revokeMutation.mutateAsync(invitation.id);
                            }}
                          >
                            ยกเลิกคำเชิญ
                          </ConfirmDeleteButton>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
              {revokeMutation.isError ? (
                <p role="alert" className="text-sm text-danger">
                  {getErrorMessage(revokeMutation.error, 'ยกเลิกคำเชิญไม่สำเร็จ')}
                </p>
              ) : null}
            </CardBody>
          </Card>
        </>
      ) : null}
    </div>
  );
}
