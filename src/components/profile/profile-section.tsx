import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function ProfileSection({
  id,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'grid gap-5 py-7 sm:py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10',
        className,
      )}
    >
      <div className="min-w-0">
        <h2 id={id} className="font-display text-base font-medium text-ink">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function ProfileFeedbackBanner({
  type,
  message,
  id,
}: {
  type: 'success' | 'error';
  message: string;
  id?: string;
}) {
  return (
    <p
      id={id}
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-lg px-3.5 py-2.5 text-sm leading-relaxed',
        type === 'error' ? 'bg-danger-bg text-danger' : 'bg-success-bg text-success-text',
      )}
    >
      {message}
    </p>
  );
}
