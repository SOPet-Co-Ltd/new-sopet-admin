'use client';

import { Suspense, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getPostLoginPath, useCurrentUser, useLogin, useSwitchPortal } from '@/hooks/useAuth';
import { getActivePortal } from '@/lib/auth/admin-portal-access';
import { useRequestPasswordReset } from '@/hooks/usePasswordReset';
import { hasClientSession } from '@/lib/api/client';
import { getErrorMessage } from '@/lib/api/errors';
import { fetchAuthSession, refreshViaBff } from '@/lib/auth/client-session';
import {
  AUTH_SESSION_MESSAGE_KEY,
  clearAuthSession,
  clearStaleClientSession,
} from '@/lib/auth-session';
import {
  forgotPasswordSchema,
  loginSchema,
  type ForgotPasswordFormValues,
  type LoginFormValues,
} from '@/lib/validations';

function getSafeRedirect(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return null;
  }
  return value;
}

async function resolveTargetWithPortalSwitch<
  TUser extends { role: string; availablePortals?: Array<'admin' | 'vendor'> },
>(
  user: TUser,
  redirectTo: string | null,
  switchPortal: (input: { portal: 'admin' | 'vendor' }) => Promise<{ user: TUser }>,
): Promise<string> {
  let targetUser = user;
  if (redirectTo) {
    const desiredPortal = redirectTo.startsWith('/vendor')
      ? 'vendor'
      : redirectTo.startsWith('/admin')
        ? 'admin'
        : null;
    if (
      desiredPortal &&
      getActivePortal(user.role) !== desiredPortal &&
      user.availablePortals?.includes(desiredPortal)
    ) {
      const switched = await switchPortal({ portal: desiredPortal });
      targetUser = switched.user;
    }
  }
  return redirectTo ?? getPostLoginPath(targetUser);
}

let loginDashboardNavigationStarted = false;

/** @internal Vitest resets between examples that mount LoginPage twice. */
export function resetLoginDashboardNavigationForTests(): void {
  loginDashboardNavigationStarted = false;
}

function assignToDashboardOnce(href: string, onRedirecting: () => void): void {
  if (loginDashboardNavigationStarted) {
    return;
  }
  loginDashboardNavigationStarted = true;
  onRedirecting();
  window.location.assign(href);
}

function LoginPageContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));
  const { user, isAuthenticated } = useCurrentUser();
  const login = useLogin();
  const switchPortal = useSwitchPortal();
  const requestReset = useRequestPasswordReset();
  const [isRedirectingToDashboard, setIsRedirectingToDashboard] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetMessageIsError, setResetMessageIsError] = useState(false);
  const [sessionMessage] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const stored = sessionStorage.getItem(AUTH_SESSION_MESSAGE_KEY);
    if (stored) {
      sessionStorage.removeItem(AUTH_SESSION_MESSAGE_KEY);
    }
    return stored;
  });

  useEffect(() => {
    clearStaleClientSession(queryClient);
  }, [queryClient]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const forgotForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  useEffect(() => {
    if (!isAuthenticated || !hasClientSession() || !user) {
      return;
    }

    let cancelled = false;

    void (async () => {
      let session = await fetchAuthSession();
      if (!session.authenticated) {
        const refreshed = await refreshViaBff();
        if (refreshed) {
          session = await fetchAuthSession();
        }
      }

      if (cancelled) {
        return;
      }

      if (!session.authenticated) {
        clearAuthSession(queryClient);
        return;
      }

      const target = await resolveTargetWithPortalSwitch(
        user,
        redirectTo,
        switchPortal.mutateAsync,
      );

      if (cancelled || target === '/login') {
        return;
      }
      assignToDashboardOnce(target, () => setIsRedirectingToDashboard(true));
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, queryClient, redirectTo, switchPortal, user]);

  async function onSubmit(values: LoginFormValues) {
    try {
      const result = await login.mutateAsync(values);
      const target = await resolveTargetWithPortalSwitch(
        result.user,
        redirectTo,
        switchPortal.mutateAsync,
      );
      assignToDashboardOnce(target, () => setIsRedirectingToDashboard(true));
    } catch (err) {
      form.setError('root', {
        message: getErrorMessage(err, 'เข้าสู่ระบบไม่สำเร็จ'),
      });
    }
  }

  async function onForgotSubmit(values: ForgotPasswordFormValues) {
    setResetMessage(null);
    setResetMessageIsError(false);
    try {
      const message = await requestReset.mutateAsync(values.email);
      setResetMessage(message);
      forgotForm.reset();
    } catch (err) {
      setResetMessage(getErrorMessage(err, 'ส่งคำขอไม่สำเร็จ'));
      setResetMessageIsError(true);
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-brand p-12 text-white lg:flex">
        <div>
          <p className="font-display text-3xl font-semibold">SOPet</p>
          <p className="mt-1 text-sm text-white/80">แพลตฟอร์มสัตว์เลี้ยงครบวงจร</p>
        </div>
        <div>
          <p className="font-display text-2xl leading-normal">
            จัดการร้านค้า สินค้า และคำสั่งซื้อ
            <br />
            ได้ในที่เดียว
          </p>
          <p className="mt-4 max-w-sm text-sm text-white/75">
            พอร์ทัลสำหรับผู้ขายและผู้ดูแลระบบ SOPet
          </p>
        </div>
        <p className="text-xs text-white/50">© SOPet</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-cream px-4 py-12">
        <Card className="w-full max-w-md">
          <CardBody>
            {showForgot ? (
              <form onSubmit={forgotForm.handleSubmit(onForgotSubmit)} className="space-y-5">
                <div>
                  <h1 className="font-display text-xl font-semibold text-ink">ลืมรหัสผ่าน</h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้
                  </p>
                </div>
                <div>
                  <Label htmlFor="forgot-email" required>
                    อีเมล
                  </Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!forgotForm.formState.errors.email}
                    aria-describedby={
                      forgotForm.formState.errors.email ? 'forgot-email-error' : undefined
                    }
                    {...forgotForm.register('email')}
                    className="mt-1.5"
                  />
                  {forgotForm.formState.errors.email ? (
                    <p id="forgot-email-error" role="alert" className="mt-1 text-xs text-danger">
                      {forgotForm.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>
                {resetMessage ? (
                  <p
                    role={resetMessageIsError ? 'alert' : 'status'}
                    className={`text-sm ${resetMessageIsError ? 'text-danger' : 'text-success'}`}
                  >
                    {resetMessage}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={requestReset.isPending}
                  aria-busy={requestReset.isPending}
                >
                  {requestReset.isPending ? 'กำลังส่ง...' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
                </Button>
                <button
                  type="button"
                  className="w-full text-center text-sm text-brand hover:underline"
                  onClick={() => {
                    setShowForgot(false);
                    setResetMessage(null);
                  }}
                >
                  กลับไปเข้าสู่ระบบ
                </button>
              </form>
            ) : (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="mb-2 lg:hidden">
                  <p className="font-display text-2xl font-semibold text-ink">SOPet Admin</p>
                </div>
                <div>
                  <h1 className="font-display text-xl font-semibold text-ink">เข้าสู่ระบบ</h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    ใช้บัญชีผู้ดูแลหรือผู้ขายของคุณ
                  </p>
                </div>

                {sessionMessage ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
                  >
                    {sessionMessage}
                  </p>
                ) : null}

                <div>
                  <Label htmlFor="email" required>
                    อีเมล
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!form.formState.errors.email}
                    aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
                    {...form.register('email')}
                    className="mt-1.5"
                  />
                  {form.formState.errors.email ? (
                    <p id="email-error" role="alert" className="mt-1 text-xs text-danger">
                      {form.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" required>
                      รหัสผ่าน
                    </Label>
                    <button
                      type="button"
                      className="text-xs text-brand hover:underline"
                      onClick={() => setShowForgot(true)}
                    >
                      ลืมรหัสผ่าน?
                    </button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="กรอกรหัสผ่าน"
                    aria-invalid={!!form.formState.errors.password}
                    aria-describedby={form.formState.errors.password ? 'password-error' : undefined}
                    {...form.register('password')}
                    className="mt-1.5"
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

                <Button
                  type="submit"
                  className="w-full"
                  disabled={login.isPending || isRedirectingToDashboard}
                  aria-busy={login.isPending || isRedirectingToDashboard}
                >
                  {login.isPending || isRedirectingToDashboard
                    ? 'กำลังเข้าสู่ระบบ...'
                    : 'เข้าสู่ระบบ'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  ยังไม่มีบัญชี?{' '}
                  <Link href="/register" className="font-medium text-brand hover:underline">
                    สมัครเป็นผู้ขาย
                  </Link>
                </p>
                <p className="text-center text-sm text-muted-foreground">
                  <Link href="/guide" className="font-medium text-brand hover:underline">
                    อ่านคู่มืออย่างเป็นทางการ
                  </Link>
                </p>
              </form>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-12 text-center text-muted-foreground">กำลังโหลด...</p>}>
      <LoginPageContent />
    </Suspense>
  );
}
