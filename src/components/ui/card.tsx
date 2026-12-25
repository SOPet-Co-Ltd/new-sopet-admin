import { cn } from '@/lib/utils';

export function Card({
  className,
  children,
  role,
  'data-tour-id': dataTourId,
}: {
  className?: string;
  children: React.ReactNode;
  role?: React.AriaRole;
  'data-tour-id'?: string;
}) {
  return (
    <div
      role={role}
      data-tour-id={dataTourId}
      className={cn(
        'min-w-0 rounded-xl border border-border bg-card shadow-[var(--shadow-card)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('border-b border-border px-5 py-4', className)}>{children}</div>;
}

export function CardBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('p-5', className)}>{children}</div>;
}

export function PageHeader({
  title,
  description,
  action,
  back,
  badge,
  tabs,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  back?: React.ReactNode;
  badge?: React.ReactNode;
  tabs?: React.ReactNode;
}) {
  return (
    <div className={cn('mb-6', tabs && 'border-b border-border')}>
      {back ? <div className="mb-2.5">{back}</div> : null}
      <div className={cn('flex flex-wrap items-end justify-between gap-4', tabs && 'pb-4')}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-semibold text-balance break-words text-ink">
              {title}
            </h1>
            {badge ? <div className="shrink-0">{badge}</div> : null}
          </div>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground text-pretty">{description}</p>
          ) : null}
        </div>
        {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
      </div>
      {tabs ? <div className="-mb-px">{tabs}</div> : null}
    </div>
  );
}
