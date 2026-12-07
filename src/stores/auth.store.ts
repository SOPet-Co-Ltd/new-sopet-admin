import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { User } from '@/types';

const AUTH_STORAGE_KEY = 'sopet-admin-auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  setUser: (user: User | null) => void;
  clearAuth: () => void;
  setHasHydrated: (value: boolean) => void;
}

type PersistedAuth = Pick<AuthState, 'user' | 'isAuthenticated'>;

// localStorage reads are async relative to a sign-in that finishes in the same
// gap. A snapshot taken before setUser/clearAuth must not overwrite that session,
// or AuthGuard sends a correct login back to /login.
let sessionRevision = 0;
let revisionAtLastRead = 0;

function bumpSessionRevision(): void {
  sessionRevision += 1;
}

function createAuthStorage() {
  const base = createJSONStorage<PersistedAuth>(() => localStorage);
  if (!base) {
    return undefined;
  }
  return {
    ...base,
    getItem: (name: string) => {
      revisionAtLastRead = sessionRevision;
      return base.getItem(name);
    },
  };
}

function mergeAuthState(persisted: unknown, current: AuthState): AuthState {
  const stored = (persisted ?? {}) as Partial<PersistedAuth>;
  if (sessionRevision !== revisionAtLastRead) {
    return {
      ...current,
      ...stored,
      user: current.user,
      isAuthenticated: current.isAuthenticated,
    };
  }
  return {
    ...current,
    ...stored,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hasHydrated: false,
      setUser: (user) => {
        bumpSessionRevision();
        set({ user, isAuthenticated: !!user });
      },
      clearAuth: () => {
        bumpSessionRevision();
        set({ user: null, isAuthenticated: false });
      },
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createAuthStorage(),
      merge: mergeAuthState,
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

// Each tab hydrates this store from localStorage exactly once, at module load. With no
// cross-tab sync, a tab left open on /login before a sibling tab logs in keeps a stale
// isAuthenticated:false forever - so guard checks in that tab (AuthGuard, /register,
// /login) never see the login and can bounce the user back to /login even though the
// cookie/localStorage both already say authenticated (row 38 regression). Re-hydrating
// on the storage event keeps every open tab's in-memory auth state converged with
// whichever tab last logged in or out.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === AUTH_STORAGE_KEY) {
      void useAuthStore.persist.rehydrate();
    }
  });
}
