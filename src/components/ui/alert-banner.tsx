import type { ReactNode } from 'react';
import {
  HiCheckCircle,
  HiExclamationTriangle,
  HiInformationCircle,
  HiXCircle,
} from 'react-icons/hi2';
import { cn } from '@/lib/utils';

type AlertVariant = 'info' | 'warning' | 'danger' | 'success';

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof HiInformationCircle }
> = {
  info: {
    container: 'border-info-text/20 bg-info-bg text-info-text',
    icon: HiInformationCircle,
  },
  warning: {
    container: 'border-warning-text/20 bg-warning-bg text-warning-text',
    icon: HiExclamationTriangle,
  },
  danger: {
    container: 'border-danger/20 bg-danger-bg text-danger',
    icon: HiXCircle,
  },
  success: {
    container: 'border-success-text/20 bg-success-bg text-success-text',
    icon: HiCheckCircle,
  },
};

export function AlertBanner({
  variant = 'info',
  title,
  children,
  action,
  className,
}: {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const { container, icon: Icon } = VARIANT_STYLES[variant];
  const role = variant === 'danger' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={cn(
        'flex flex-wrap items-start gap-3 rounded-lg border px-3.5 py-3 text-sm',
        container,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium text-ink">{title}</p> : null}
        {children ? <div className={cn(title && 'mt-0.5', 'text-pretty')}>{children}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
