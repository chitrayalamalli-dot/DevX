import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'user' | 'admin';
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (phone: string, name: string) => void;
  loginAsAdmin: (phone: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: (phone: string, name: string) => {
        const user: User = {
          id: `user_${Date.now().toString(36)}`,
          name,
          phone,
          role: 'user',
        };
        set({ user, isAuthenticated: true });
      },

      loginAsAdmin: (phone: string) => {
        const user: User = {
          id: `admin_${Date.now().toString(36)}`,
          name: 'Admin',
          phone,
          role: 'admin',
        };
        set({ user, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: 'v2j-auth' }
  )
);
