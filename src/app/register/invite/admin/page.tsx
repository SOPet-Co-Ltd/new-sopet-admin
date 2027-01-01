'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getDashboardPath, useCurrentUser } from '@/hooks/useAuth';
import {
  useAcceptAdminInvitation,
  useAcceptAdminInvitationAsExistingUser,
  useAdminInvitationByToken,
} from '@/hooks/useAdminTeam';
import { fetchMyAdminPermissions } from '@/lib/api/iam';
import { clearAuthSessionAsync } from '@/lib/auth-session';
import { getFirstAllowedAdminPath } from '@/lib/auth/permission-nav';
import { hasClientSession } from '@/lib/api/client';
import { useSecretTokenParam } from '@/lib/auth/useSecretTokenParam';
import { getErrorMessage } from '@/lib/api/errors';
import { useAuthStore } from '@/stores/auth.store';

const schema = z.object({
  fullName: z.string().trim().min(1, 'กรุณากรอกชื่อ'),
  password: z.string().min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'),
});

type FormValues = z.infer<typeof schema>;

function AcceptAdminInviteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const token = useSecretTokenParam();
  const {
    data: invitation,
    isLoading: loadingInvitation,
    error: invitationError,
  } = useAdminInvitationByToken(token);
  const acceptMutation = useAcceptAdminInvitation();
  const acceptExistingMutation = useAcceptAdminInvitationAsExistingUser();
  const { user, isAuthenticated } = useCurrentUser();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  const hasActiveSession = hasHydrated && isAuthenticated && hasClientSession() && !!user;
  const shouldRedirectDashboard = hasActiveSession && !token;
  const existingEmailMatches =
    hasActiveSession &&
    invitation?.userExists &&
    user?.email?.toLowerCase() === invitation.email.toLowerCase();

  useEffect(() => {
    if (!shouldRedirectDashboard || !user) {
      return;
    }

    router.replace(getDashboardPath(user.role));
  }, [router, shouldRedirectDashboard, user]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', password: '' },
  });

  useEffect(() => {
    if (!token) {
      form.setError('root', { message: 'ลิงก์คำเชิญไม่ถูกต้อง' });
    }
  }, [form, token]);

  async function navigateAfterAdminAccept(role: string) {
    if (role === 'admin') {
      router.push('/admin/stores');
      return;
    }
    let nextPath = '/admin/analytics';
    if (role === 'admin_staff') {
      try {
        const perms = await fetchMyAdminPermissions();
        const permissionSet = new Set(perms.permissions);
        nextPath = getFirstAllowedAdminPath((id) => permissionSet.has(id), perms.isOwner);
      } catch {
        nextPath = '/admin/profile';
      }
    }
    router.push(nextPath);
  }

  async function onAcceptExisting() {
    if (!token) return;
    try {
      const result = await acceptExistingMutation.mutateAsync(token);
      await navigateAfterAdminAccept(result.user.role);
    } catch (err) {
      form.setError('root', {
        message: getErrorMessage(err, 'ตอบรับคำเชิญไม่สำเร็จ'),
      });
    }
  }

  async function onSubmit(values: FormValues) {
    if (!token) return;
    try {
      const result = await acceptMutation.mutateAsync({
        token,
        password: values.password,
        fullName: values.fullName,
      });
      await navigateAfterAdminAccept(result.user.role);
    } catch (err) {
      form.setError('root', {
        message: getErrorMessage(err, 'ตอบรับคำเชิญไม่สำเร็จ'),
      });
    }
  }

  if (!hasHydrated || shouldRedirectDashboard) {
    return <p className="text-muted-foreground">กำลังเปลี่ยนหน้า...</p>;
  }

  if (existingEmailMatches && invitation?.status === 'pending') {
    return (
      <Card className="w-full max-w-lg">
        <CardBody className="space-y-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-ink">คำเชิญเป็นผู้ดูแลระบบ</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              ตอบรับคำเชิญเพื่อเพิ่มสิทธิ์ผู้ดูแลระบบให้กับบัญชี{' '}
              <span className="font-medium text-ink">{invitation.email}</span>
            </p>
          </div>
          {form.formState.errors.root ? (
            <p role="alert" className="text-sm text-danger">
              {form.formState.errors.root.message}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={acceptExistingMutation.isPending}
              aria-busy={acceptExistingMutation.isPending}
              onClick={() => void onAcceptExisting()}
            >
              {acceptExistingMutation.isPending
                ? 'กำลังตอบรับคำเชิญ...'
                : 'ตอบรับคำเชิญเพื่อเพิ่มสิทธิ์ผู้ดูแลระบบ'}
            </Button>
            <Button variant="outline" asChild>
              <Link href={getDashboardPath(user.role)}>ยกเลิก</Link>
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (hasActiveSession && user && !existingEmailMatches) {
    return (
      <Card className="w-full max-w-lg">
        <CardBody className="space-y-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-ink">
              คุณเข้าสู่ระบบด้วยบัญชีอื่นอยู่
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              ขณะนี้คุณเข้าสู่ระบบด้วย <span className="font-medium text-ink">{user.email}</span>{' '}
              กรุณาออกจากระบบก่อนเพื่อตอบรับคำเชิญผู้ดูแลระบบนี้
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={isSigningOut}
              aria-busy={isSigningOut}
              onClick={async () => {
                setIsSigningOut(true);
                try {
                  await clearAuthSessionAsync(queryClient);
                } finally {
                  setIsSigningOut(false);
                }
              }}
            >
              {isSigningOut ? 'กำลังออกจากระบบ...' : 'ออกจากระบบเพื่อรับคำเชิญ'}
            </Button>
            <Button variant="outline" asChild>
              <Link href={getDashboardPath(user.role)}>กลับไปหน้าหลัก</Link>
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (!token || invitationError || (!loadingInvitation && !invitation)) {
    return (
      <Card className="w-full max-w-lg">
        <CardBody className="space-y-3">
          <h1 className="font-display text-xl font-semibold text-ink">ลิงก์คำเชิญไม่ถูกต้อง</h1>
          <p className="text-sm text-muted-foreground">
            ลิงก์คำเชิญนี้อาจถูกใช้ไปแล้ว ถูกยกเลิก หรือหมดอายุ
            กรุณาติดต่อผู้ดูแลระบบเพื่อขอคำเชิญใหม่
          </p>
          <Button variant="outline" asChild>
            <Link href="/login">เข้าสู่ระบบ</Link>
          </Button>
        </CardBody>
      </Card>
    );
  }

  if (loadingInvitation) {
    return <p className="text-muted-foreground">กำลังโหลด...</p>;
  }

  if (invitation && invitation.status !== 'pending') {
    return (
      <Card className="w-full max-w-lg">
        <CardBody className="space-y-3">
          <h1 className="font-display text-xl font-semibold text-ink">คำเชิญนี้ถูกใช้ไปแล้ว</h1>
          <p className="text-sm text-muted-foreground">
            คำเชิญสำหรับ {invitation.email} ไม่สามารถใช้งานได้อีก
            กรุณาติดต่อผู้ดูแลระบบเพื่อขอคำเชิญใหม่
          </p>
          <Button variant="outline" asChild>
            <Link href="/login">เข้าสู่ระบบ</Link>
          </Button>
        </CardBody>
      </Card>
    );
  }

  if (invitation?.userExists) {
    const loginHref = `/login?redirect=${encodeURIComponent(
      token
        ? `/register/invite/admin#token=${encodeURIComponent(token)}`
        : '/register/invite/admin',
    )}`;
    return (
      <Card className="w-full max-w-lg">
        <CardBody className="space-y-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-ink">คำเชิญเป็นผู้ดูแลระบบ</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              บัญชี <span className="font-medium text-ink">{invitation.email}</span>{' '}
              มีอยู่ในระบบแล้ว กรุณาเข้าสู่ระบบเพื่อเพิ่มสิทธิ์ผู้ดูแลระบบให้กับบัญชีนี้
            </p>
          </div>
          <Button asChild>
            <Link href={loginHref}>เข้าสู่ระบบเพื่อตอบรับคำเชิญ</Link>
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg">
      <CardBody>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <h1 className="font-display text-xl font-semibold text-ink">คำเชิญเป็นผู้ดูแลระบบ</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              ตั้งรหัสผ่านและชื่อเพื่อสร้างบัญชีผู้ดูแลระบบสำหรับ{' '}
              <span className="font-medium text-ink">{invitation?.email}</span>
            </p>
          </div>

          <div>
            <Label htmlFor="fullName" required>
              ชื่อ-นามสกุล
            </Label>
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="ชื่อ-นามสกุล"
              aria-invalid={!!form.formState.errors.fullName}
              aria-describedby={form.formState.errors.fullName ? 'fullName-error' : undefined}
              className="mt-1.5"
              {...form.register('fullName')}
            />
            {form.formState.errors.fullName ? (
              <p id="fullName-error" role="alert" className="mt-1 text-xs text-danger">
                {form.formState.errors.fullName.message}
              </p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="password" required>
              รหัสผ่าน
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="อย่างน้อย 8 ตัวอักษร"
              aria-invalid={!!form.formState.errors.password}
              aria-describedby={form.formState.errors.password ? 'password-error' : undefined}
              className="mt-1.5"
              {...form.register('password')}
            />
            {form.formState.errors.password ? (
              <p id="password-error" role="alert" className="mt-1 text-xs text-danger">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          {form.formState.errors.root ? (
            <p role="alert" className="text-sm text-danger">
              {form.formState.errors.root.message}
            </p>
          ) : null}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={!token || acceptMutation.isPending}
              aria-busy={acceptMutation.isPending}
            >
              {acceptMutation.isPending ? 'กำลังสร้างบัญชี...' : 'สร้างบัญชีและเข้าใช้งาน'}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">เข้าสู่ระบบ</Link>
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

export default function AcceptAdminInvitePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <Suspense fallback={<p className="text-muted-foreground">กำลังโหลด...</p>}>
        <AcceptAdminInviteForm />
      </Suspense>
    </div>
  );
}
