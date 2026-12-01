import { create } from 'zustand';
import { User, LockInfo } from '../features/auth/types';
import { authService, LoginCredentials, RegisterData } from '../features/auth/services/auth.service';
import {
  ApiError,
  setInMemoryAuthToken,
  setOnUnauthorizedHandler,
} from '../shared/lib/api-client';
import { clearAllAppCache } from '../shared/lib/query-client';
import { useUIStore } from './uiStore';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  lockInfo: LockInfo | null;
  attemptsRemaining: number | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  initialize: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  setOnUnauthorizedHandler(() => {
    setInMemoryAuthToken(null);
    useUIStore.getState().setActiveTab('dashboard');
    set({
      user: null,
      token: null,
      error: null,
      lockInfo: null,
      attemptsRemaining: null,
    });
  });

  return {
    user: null,
    token: null,
    isLoading: true,
    error: null,
    lockInfo: null,
    attemptsRemaining: null,

    setUser: (user: User) => {
      set({ user });
    },

    refreshUser: async () => {
      try {
        const response = await authService.getCurrentUser();
        const user = response.data.user;
        set({ user });
      } catch {
        // keep current user or ignore
      }
    },

    initialize: async () => {
      try {
        // Session restores automatically from HttpOnly cookie when present
        const response = await authService.getCurrentUser();
        const user = response.data.user;
        set({ user, isLoading: false, error: null });
      } catch {
        setInMemoryAuthToken(null);
        clearAllAppCache();
        set({ user: null, token: null, isLoading: false });
      }
    },

    login: async (credentials: LoginCredentials) => {
      set({ isLoading: true, error: null, lockInfo: null, attemptsRemaining: null });
      try {
        const response = await authService.login(credentials);
        const { user, token } = response.data;

        clearAllAppCache();
        setInMemoryAuthToken(token);
        useUIStore.getState().setActiveTab('dashboard');

        set({
          user,
          token,
          isLoading: false,
          error: null,
          lockInfo: null,
          attemptsRemaining: null,
        });
      } catch (err) {
        const apiErr = err as ApiError;
        const details = apiErr.details as any;

        const isLocked = apiErr.statusCode === 423 || Boolean(details?.lockUntil);
        const minutesRemaining = details?.minutesRemaining || 15;
        const lockUntil = details?.lockUntil || null;
        const attemptsRemaining =
          typeof details?.attemptsRemaining === 'number'
            ? details.attemptsRemaining
            : null;

        set({
          isLoading: false,
          error: apiErr.message || 'Error al iniciar sesión',
          lockInfo: isLocked
            ? {
                isLocked: true,
                minutesRemaining,
                lockUntil,
              }
            : null,
          attemptsRemaining,
        });

        throw err;
      }
    },

    register: async (data: RegisterData) => {
      set({ isLoading: true, error: null, lockInfo: null, attemptsRemaining: null });
      try {
        const response = await authService.register(data);
        const { user, token } = response.data;

        clearAllAppCache();
        setInMemoryAuthToken(token);
        useUIStore.getState().setActiveTab('dashboard');

        set({
          user,
          token,
          isLoading: false,
          error: null,
        });
      } catch (err) {
        const apiErr = err as ApiError;
        set({
          isLoading: false,
          error: apiErr.message || 'Error al registrar la cuenta',
        });
        throw err;
      }
    },

    logout: () => {
      setInMemoryAuthToken(null);
      authService.logout().catch(() => {});
      clearAllAppCache();
      useUIStore.getState().setActiveTab('dashboard');
      set({
        user: null,
        token: null,
        error: null,
        lockInfo: null,
        attemptsRemaining: null,
      });
    },

    clearError: () => {
      set({ error: null, lockInfo: null, attemptsRemaining: null });
    },
  };
});
