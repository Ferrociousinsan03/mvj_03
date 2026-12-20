import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Session } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  setAuth: (session: Session) => void;
  updateUser: (user: Partial<User>) => void;
  checkAuth: () => Promise<void>;
}

const STORAGE_KEY = 'examguard_session';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email: string, password: string) => {
        try {
          const api = (await import('../lib/api')).default;
          const response = await api.post('/auth/login', { email, password });
          const session = response.data.session;
          get().setAuth(session);
          return {};
        } catch (error: unknown) {
          const axiosError = error as { response?: { data?: { error?: string } } };
          return { error: axiosError.response?.data?.error || 'Login failed' };
        }
      },

      logout: async () => {
        try {
          const api = (await import('../lib/api')).default;
          await api.post('/auth/logout');
        } catch {
          // Ignore logout errors
        } finally {
          set({ user: null, token: null, isAuthenticated: false });
          localStorage.removeItem(STORAGE_KEY);
        }
      },

      setAuth: (session: Session) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        set({
          user: session.user,
          token: session.access_token,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      updateUser: (userData: Partial<User>) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },

      checkAuth: async () => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          try {
            const session: Session = JSON.parse(stored);
            if (session.expires_at > Date.now()) {
              set({
                user: session.user,
                token: session.access_token,
                isAuthenticated: true,
                isLoading: false,
              });
              return;
            }
          } catch {
            // Invalid stored session
          }
        }
        set({ isLoading: false });
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);