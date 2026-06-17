import { create } from 'zustand';
import type { User, LoginRequest } from '../../shared/types';
import { mockUsers } from '../mock/data';

export const TEST_PASSWORDS: Record<string, string> = {
  admin: 'admin123',
  energy_manager: 'energy123',
  building_admin: 'building123',
  charging_op: 'charging123',
  employee1: 'employee123',
};

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
  hasPermission: (permission: string) => boolean;
}

const generateToken = (userId: string, username: string, role: string) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    userId,
    username,
    role,
    exp: Date.now() + 24 * 60 * 60 * 1000,
    iat: Date.now(),
  }));
  const signature = btoa('low-carbon-park-secret-key');
  return `${header}.${payload}.${signature}`;
};

const decodeToken = (token: string): { userId: string; username: string; role: string; exp: number; iat: number } | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null });
    await new Promise((resolve) => setTimeout(resolve, 500));

    const user = mockUsers.find(
      (u) => u.username === credentials.username && u.status === 'active'
    );

    if (!user) {
      set({ error: '用户名或密码错误', isLoading: false });
      return false;
    }

    const expectedPassword = TEST_PASSWORDS[credentials.username];
    if (!expectedPassword || credentials.password !== expectedPassword) {
      set({ error: '用户名或密码错误', isLoading: false });
      return false;
    }

    const token = generateToken(user.id, user.username, user.role);

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('currentUserId', user.id);

    set({ user, token, isAuthenticated: true, isLoading: false });
    setTimeout(() => {
      try {
        const evt = new CustomEvent('auth-change', { detail: { userId: user.id } });
        window.dispatchEvent(evt);
      } catch {}
    }, 0);
    return true;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentUserId');
    set({ user: null, token: null, isAuthenticated: false, error: null });
    try {
      const evt = new CustomEvent('auth-change', { detail: { userId: null } });
      window.dispatchEvent(evt);
    } catch {}
  },

  checkAuth: () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const savedUserId = localStorage.getItem('currentUserId');

    if (token && userStr) {
      try {
        const decoded = decodeToken(token);
        if (!decoded || decoded.exp < Date.now()) {
          throw new Error('Token expired or invalid');
        }
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true });
        setTimeout(() => {
          try {
            const evt = new CustomEvent('auth-change', { detail: { userId: savedUserId || user.id } });
            window.dispatchEvent(evt);
          } catch {}
        }, 0);
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('currentUserId');
        set({ user: null, token: null, isAuthenticated: false });
      }
    }
  },

  hasPermission: (permission: string) => {
    const { user } = get();
    if (!user) return false;

    const permissions: Record<string, string[]> = {
      employee: ['charging:view', 'charging:reserve', 'demand:view', 'demand:participate'],
      building_admin: ['building:view', 'building:manage', 'alert:view', 'alert:manage', 'workorder:manage'],
      charging_operator: ['charging:view', 'charging:manage', 'charging:station'],
      energy_manager: ['solar:view', 'solar:manage', 'storage:view', 'storage:manage', 'building:view', 'carbon:view', 'carbon:approve', 'retrofit:view', 'retrofit:manage', 'threshold:view'],
      management: ['*'],
    };

    const userPermissions = permissions[user.role] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  },
}));
