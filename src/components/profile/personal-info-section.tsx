'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ImageUploadField } from '@/components/ui/image-upload-field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useResendEmailVerification } from '@/hooks/useEmailVerification';
import { useUpdateUserProfile } from '@/hooks/useStoreSettings';
import { getErrorMessage } from '@/lib/api/errors';
import { profileFormSchema, type ProfileFormValues } from '@/lib/validations';
import type { User } from '@/types';
import { ProfileFeedbackBanner, ProfileSection } from './profile-section';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

export function PersonalInfoSection({
  user,
  photoDraft,
  onPhotoDraftChange,
}: {
  user: User | null | undefined;
  photoDraft: string | null;
  onPhotoDraftChange: (url: string | null) => void;
}) {
  const updateProfile = useUpdateUserProfile();
  const resendVerification = useResendEmailVerification();

  const [profileFeedback, setProfileFeedback] = useState<FeedbackState>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<FeedbackState>(null);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { fullName: '', email: '' },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({ fullName: user.fullName, email: user.email });
    }
  }, [user, profileForm]);

  const photoUrl = photoDraft ?? user?.profilePhotoUrl ?? '';

  async function onProfileSubmit(values: ProfileFormValues) {
    setProfileFeedback(null);
    try {
      await updateProfile.mutateAsync({
        fullName: values.fullName,
        profilePhotoUrl: photoUrl.trim() ? photoUrl.trim() : null,
      });
      onPhotoDraftChange(null);
      setProfileFeedback({ type: 'success', message: 'บันทึกข้อมูลแล้ว' });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        message: getErrorMessage(err, 'บันทึกข้อมูลไม่สำเร็จ'),
      });
    }
  }

  async function onResendVerification() {
    setVerifyFeedback(null);
    try {
      await resendVerification.mutateAsync();
      setVerifyFeedback({ type: 'success', message: 'ส่งอีเมลยืนยันแล้ว' });
    } catch (err) {
      setVerifyFeedback({
        type: 'error',
        message: getErrorMessage(err, 'ส่งอีเมลยืนยันไม่สำเร็จ'),
      });
    }
  }

  return (
    <ProfileSection
      id="profile-personal-info"
      title="ข้อมูลส่วนตัว"
      description="รูปโปรไฟล์ ชื่อที่แสดงในระบบ และสถานะอีเมล"
    >
      <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="max-w-xl space-y-6">
        <ImageUploadField
          label="รูปโปรไฟล์"
          value={photoUrl}
          onChange={onPhotoDraftChange}
          onClear={() => onPhotoDraftChange('')}
          folder="profiles"
          showUrl={false}
        />

        <div className="space-y-1.5">
          <Label htmlFor="fullName" required>
            ชื่อ-นามสกุล
          </Label>
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="ชื่อ-นามสกุล"
            aria-invalid={!!profileForm.formState.errors.fullName}
            aria-describedby={profileForm.formState.errors.fullName ? 'fullName-error' : undefined}
            {...profileForm.register('fullName')}
          />
          {profileForm.formState.errors.fullName ? (
            <p id="fullName-error" role="alert" className="text-xs leading-relaxed text-danger">
              {profileForm.formState.errors.fullName.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="email">อีเมล</Label>
            {user?.emailVerified ? (
              <Badge className="bg-success-bg text-success-text">ยืนยันแล้ว</Badge>
            ) : (
              <Badge className="bg-warning-bg text-warning-text">ยังไม่ยืนยัน</Badge>
            )}
          </div>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!profileForm.formState.errors.email}
            aria-describedby={profileForm.formState.errors.email ? 'email-error' : 'email-hint'}
            {...profileForm.register('email')}
            disabled
          />
          {profileForm.formState.errors.email ? (
            <p id="email-error" role="alert" className="text-xs leading-relaxed text-danger">
              {profileForm.formState.errors.email.message}
            </p>
          ) : (
            <p id="email-hint" className="text-xs leading-relaxed text-muted-foreground">
              ไม่สามารถเปลี่ยนอีเมลได้ในขณะนี้
            </p>
          )}
          {user && !user.emailVerified ? (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-9"
                disabled={resendVerification.isResendDisabled}
                onClick={() => void onResendVerification()}
              >
                {resendVerification.resendButtonLabel}
              </Button>
              {verifyFeedback ? (
                <p
                  role={verifyFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`text-xs leading-relaxed ${
                    verifyFeedback.type === 'error' ? 'text-danger' : 'text-success-text'
                  }`}
                >
                  {verifyFeedback.message}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {profileFeedback ? (
          <ProfileFeedbackBanner type={profileFeedback.type} message={profileFeedback.message} />
        ) : null}

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="submit"
            className="min-h-11 px-5"
            disabled={updateProfile.isPending}
            aria-busy={updateProfile.isPending}
          >
            {updateProfile.isPending ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
          </Button>
        </div>
      </form>
    </ProfileSection>
  );
}
