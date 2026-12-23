'use client';

import { Controller, type Control } from 'react-hook-form';
import type { PromotionFormValues } from '@/lib/validations/promotions';
import { cn } from '@/lib/utils';

const SECTION_DESCRIPTION =
  'โปรโมชันที่ปิดการแสดงจะไม่ปรากฏในรายการให้เลือกที่หน้าชำระเงิน ลูกค้ายังใช้ได้โดยกรอกรหัสโปรโมชัน';

export function ShowInPromotionListFields({
  control,
  idPrefix = 'promo',
}: {
  control: Control<PromotionFormValues>;
  idPrefix?: string;
}) {
  const sectionId = `${idPrefix}-section-show-in-list`;
  const descriptionId = `${idPrefix}-show-in-list-description`;
  const offHintId = `${idPrefix}-show-in-list-off-hint`;

  return (
    <section aria-labelledby={sectionId} className={cn('space-y-4 p-5 md:p-6')}>
      <div>
        <h3 id={sectionId} className="font-display text-sm font-medium text-balance text-ink">
          การแสดงที่หน้าชำระเงิน
        </h3>
        <p
          id={descriptionId}
          className="mt-1 max-w-prose text-pretty text-sm text-muted-foreground"
        >
          {SECTION_DESCRIPTION}
        </p>
      </div>

      <Controller
        control={control}
        name="showInPromotionList"
        render={({ field }) => (
          <label
            htmlFor={`${idPrefix}-show-in-list`}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface/60 px-4 py-3 transition-colors hover:bg-surface"
          >
            <input
              id={`${idPrefix}-show-in-list`}
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-border accent-brand"
              checked={field.value ?? true}
              onChange={(e) => field.onChange(e.target.checked)}
              onBlur={field.onBlur}
              ref={field.ref}
              name={field.name}
              aria-describedby={
                field.value === false ? `${descriptionId} ${offHintId}` : descriptionId
              }
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                แสดงในรายการโปรโมชันที่หน้าชำระเงิน
              </span>
              {field.value === false ? (
                <span id={offHintId} className="mt-0.5 block text-xs text-muted-foreground">
                  ปิดอยู่ = ลูกค้าต้องกรอกรหัสเอง และโปรโมชันจะไม่ถูกใช้อัตโนมัติ
                </span>
              ) : null}
            </span>
          </label>
        )}
      />
    </section>
  );
}
