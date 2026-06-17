import { create } from 'zustand';
import type { User, LoginRequest } from '../../shared/types';
import { mockUsers } from '../mock/data';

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
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const user = mockUsers.find(
        (u) => u.username === credentials.username && u.status === 'active'
      );

      if (!user) {
        set({ error: '用户名或密码错误', isLoading: false });
        return false;
      }

      const token = generateToken(user.id, user.username, user.role);

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      set({ user, token, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err) {
      set({ error: '登录失败，请重试', isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  checkAuth: () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const decoded = decodeToken(token);
        if (!decoded || decoded.exp < Date.now()) {
          throw new Error('Token expired or invalid');
        }
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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
