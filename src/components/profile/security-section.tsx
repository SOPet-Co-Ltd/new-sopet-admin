'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangePassword } from '@/hooks/useStoreSettings';
import { getErrorMessage } from '@/lib/api/errors';
import { ProfileFeedbackBanner, ProfileSection } from './profile-section';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const EMPTY_FORM = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export function SecuritySection() {
  const changePassword = useChangePassword();
  const [isExpanded, setIsExpanded] = useState(false);
  const [passwordForm, setPasswordForm] = useState(EMPTY_FORM);
  const [passwordFeedback, setPasswordFeedback] = useState<FeedbackState>(null);

  async function onPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordFeedback(null);
    if (passwordForm.newPassword.length < 8) {
      setPasswordFeedback({
        type: 'error',
        message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร',
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordFeedback({ type: 'error', message: 'รหัสผ่านใหม่ไม่ตรงกัน' });
      return;
    }
    try {
      const message = await changePassword.mutateAsync({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordFeedback({ type: 'success', message });
      setPasswordForm(EMPTY_FORM);
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        message: getErrorMessage(err, 'เปลี่ยนรหัสผ่านไม่สำเร็จ'),
      });
    }
  }

  return (
    <ProfileSection
      id="profile-security"
      title="ความปลอดภัย"
      description="จัดการรหัสผ่านสำหรับเข้าสู่ระบบ"
    >
      <div className="max-w-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">รหัสผ่าน</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              ใช้อย่างน้อย 8 ตัวอักษร และไม่ควรซ้ำกับบัญชีอื่น
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 px-4"
            onClick={() => {
              setIsExpanded((prev) => !prev);
              setPasswordFeedback(null);
            }}
            aria-expanded={isExpanded}
          >
            {isExpanded ? 'ซ่อน' : 'เปลี่ยนรหัสผ่าน'}
          </Button>
        </div>

        {isExpanded ? (
          <form
            onSubmit={onPasswordSubmit}
            className="space-y-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="currentPassword" required>
                รหัสผ่านปัจจุบัน
              </Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                placeholder="กรอกรหัสผ่านปัจจุบัน"
                aria-describedby={passwordFeedback ? 'password-form-message' : undefined}
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="newPassword" required>
                  รหัสผ่านใหม่
                </Label>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="อย่างน้อย 8 ตัวอักษร"
                  aria-describedby={passwordFeedback ? 'password-form-message' : undefined}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" required>
                  ยืนยันรหัสผ่านใหม่
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  aria-describedby={passwordFeedback ? 'password-form-message' : undefined}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                />
              </div>
            </div>

            {passwordFeedback ? (
              <ProfileFeedbackBanner
                id="password-form-message"
                type={passwordFeedback.type}
                message={passwordFeedback.message}
              />
            ) : null}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                type="submit"
                className="min-h-11 px-5"
                disabled={changePassword.isPending}
                aria-busy={changePassword.isPending}
              >
                {changePassword.isPending ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่'}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </ProfileSection>
  );
}
