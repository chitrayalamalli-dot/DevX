import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  authError: string;
  loginUser: (name: string, email: string, phone: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  clearError: () => void;
  // Legacy helpers kept for backward compat (used in some components)
  login: (phone: string, name: string) => void;
  loginAsAdmin: (phone: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      authError: '',

      // ── User Login / Register ───────────────────────────────────────
      loginUser: async (name, email, phone, _password) => {
        // Block admin emails from user accounts
        const { isAdminEmail } = await import('@/lib/adminWhitelist');
        if (email && isAdminEmail(email)) {
          return { ok: false, error: 'This email is reserved for admin use.' };
        }
        // Validate name
        const trimmedName = name.trim();
        if (trimmedName.length < 3) {
          return { ok: false, error: 'Name must be at least 3 characters.' };
        }

        const user: User = {
          id: `user_${Date.now().toString(36)}`,
          name: trimmedName,
          email: email.toLowerCase().trim(),
          phone,
          role: 'user',
        };
        set({ user, isAuthenticated: true, authError: '' });
        return { ok: true };
      },

      // ── Admin Login ─────────────────────────────────────────────────
      loginAdmin: async (email, _password) => {
        const { isAdminEmail } = await import('@/lib/adminWhitelist');
        const emailLower = email.toLowerCase().trim();
        if (!isAdminEmail(emailLower)) {
          return { ok: false, error: 'Unauthorized Admin Access. This email is not in the admin list.' };
        }

        const user: User = {
          id: `admin_${Date.now().toString(36)}`,
          name: 'Admin',
          email: emailLower,
          role: 'admin',
        };
        set({ user, isAuthenticated: true, authError: '' });
        return { ok: true };
      },

      logout: () => set({ user: null, isAuthenticated: false, authError: '' }),
      clearError: () => set({ authError: '' }),

      // ── Legacy shims (keep existing components working) ─────────────
      login: (phone: string, name: string) => {
        const user: User = {
          id: `user_${Date.now().toString(36)}`,
          name: name || 'Guest Citizen',
          email: '',
          phone,
          role: 'user',
        };
        set({ user, isAuthenticated: true });
      },

      loginAsAdmin: (phone: string) => {
        const user: User = {
          id: `admin_${Date.now().toString(36)}`,
          name: 'Admin',
          email: 'admin@nyayasetu.in',
          phone,
          role: 'admin',
        };
        set({ user, isAuthenticated: true });
      },
    }),
    { name: 'v2j-auth' }
  )
);
