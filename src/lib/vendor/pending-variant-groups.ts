import type { VariantOptionGroup } from '@/lib/variants';

const STORAGE_KEY = 'sopet.pending-variant-groups';

type PendingVariantGroups = {
  productId: string;
  groups: VariantOptionGroup[];
};

/** Remember option groups chosen before a new product has priced SKUs. */
export function savePendingVariantGroups(productId: string, groups: VariantOptionGroup[]): void {
  if (typeof window === 'undefined') return;
  const payload: PendingVariantGroups = { productId, groups };
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function readPendingVariantGroups(productId: string): VariantOptionGroup[] | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as PendingVariantGroups;
    if (parsed.productId !== productId || !Array.isArray(parsed.groups)) return null;
    return parsed.groups;
  } catch {
    return null;
  }
}

export function clearPendingVariantGroups(productId: string): void {
  if (typeof window === 'undefined') return;
  const pending = readPendingVariantGroups(productId);
  if (pending) {
    window.sessionStorage.removeItem(STORAGE_KEY);
  }
}
