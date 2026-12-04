export const ADMIN_DEBUG_STORAGE_KEY = 'admin-debug';

export function readAdminDebugEnabled(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const value = window.localStorage.getItem(ADMIN_DEBUG_STORAGE_KEY);
  return value !== null && value !== '';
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
