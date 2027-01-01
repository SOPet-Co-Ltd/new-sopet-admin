'use client';

import { HiArrowRightOnRectangle } from 'react-icons/hi2';
import { ThemeToggle } from '@/components/theme-toggle';
import { ProfileSection } from './profile-section';

export function PreferencesSection({ onLogout }: { onLogout: () => void }) {
  return (
    <ProfileSection
      id="profile-preferences"
      title="การแสดงผลและบัญชี"
      description="ปรับธีมหน้าจอและจัดการเซสชันการใช้งาน"
    >
      <div className="max-w-xl divide-y divide-border rounded-xl border border-border bg-card">
        <div className="p-1.5">
          <ThemeToggle variant="labeled" className="min-h-11" />
        </div>
        <div className="p-1.5">
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-danger-bg hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <HiArrowRightOnRectangle className="size-4 shrink-0" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </ProfileSection>
  );
}
