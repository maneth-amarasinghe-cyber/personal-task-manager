import { create } from "zustand";
import type { AuthSession, LoginCredentials } from "../types/auth";
import { isSessionValid, loginUser } from "../services/authService";

const AUTH_STORAGE_KEY = "ptm_auth_session";

function loadInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as AuthSession;
    if (!isSessionValid(parsed)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

interface AuthState {
  session: AuthSession | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  checkSession: () => boolean;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: loadInitialSession(),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const session = await loginUser(credentials);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      set({ session, isLoading: false, error: null });
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      set({ isLoading: false, error: message });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    set({ session: null, error: null });
  },

  checkSession: () => {
    const current = get().session;
    const valid = isSessionValid(current);
    if (!valid && current) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      set({ session: null });
    }
    return valid;
  },

  clearError: () => set({ error: null }),
}));