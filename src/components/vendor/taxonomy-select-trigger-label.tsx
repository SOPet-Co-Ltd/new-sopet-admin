import { cn } from '@/lib/utils';

type TaxonomySelectTriggerLabelProps = {
  isLoading: boolean;
  selectedName?: string;
  placeholder: string;
};

export function TaxonomySelectTriggerLabel({
  isLoading,
  selectedName,
  placeholder,
}: TaxonomySelectTriggerLabelProps) {
  const showPlaceholder = !isLoading && !selectedName;

  return (
    <span className={cn('min-w-0 truncate', showPlaceholder && 'text-muted-foreground')}>
      {isLoading ? 'กำลังโหลด...' : (selectedName ?? placeholder)}
    </span>
  );
}
