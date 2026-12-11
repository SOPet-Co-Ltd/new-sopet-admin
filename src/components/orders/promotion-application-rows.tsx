import type { OrderPromotionApplication } from '@/types';
import { cn, formatCurrency } from '@/lib/utils';

export function PromotionApplicationRows({
  applications,
  storeNameById,
}: {
  applications?: OrderPromotionApplication[];
  storeNameById?: Map<string, string>;
}) {
  if (!applications?.length) return null;

  return (
    <div className="space-y-1">
      {applications.map((application) => {
        const storeName = application.storeId ? storeNameById?.get(application.storeId) : undefined;
        const kind = application.scope === 'platform' ? 'โค้ดส่วนลดแพลตฟอร์ม' : 'โค้ดส่วนลดร้านค้า';
        const label = storeName
          ? `${kind} ${application.code} (${storeName})`
          : `${kind} ${application.code}`;
        return (
          <div
            key={`${application.scope}-${application.storeId ?? 'platform'}-${application.code}`}
            className="flex items-baseline justify-between gap-4 pl-3"
            data-testid="promotion-application"
          >
            <span className={cn('text-xs text-success')}>{label}</span>
            <span className="text-xs font-medium text-success">
              -{formatCurrency(application.discountAmount)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
