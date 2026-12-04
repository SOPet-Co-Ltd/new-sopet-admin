export const ADMIN_DEBUG_STORAGE_KEY = 'admin-debug';

/**
 * Must match `localStorage.getItem(ADMIN_DEBUG_STORAGE_KEY)` exactly to enable debug UI.
 * Enable: `localStorage.setItem('admin-debug', 'fa7cbabca33f6f33ab2adf729a403b9c')`
 */
export const ADMIN_DEBUG_STORAGE_VALUE = 'fa7cbabca33f6f33ab2adf729a403b9c';

export function readAdminDebugEnabled(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const value = window.localStorage.getItem(ADMIN_DEBUG_STORAGE_KEY);
  return value === ADMIN_DEBUG_STORAGE_VALUE;
}

export function subscribeAdminDebug(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener('storage', onStoreChange);
  return () => window.removeEventListener('storage', onStoreChange);
}

export function getAdminDebugServerSnapshot(): boolean {
  return false;
}
