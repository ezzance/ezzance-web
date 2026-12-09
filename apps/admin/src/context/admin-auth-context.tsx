'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { notify } from '@/lib/notify';

export interface AdminUserSession {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: string[];
  accessToken: string;
}

interface AdminAuthContextValue {
  admin: AdminUserSession | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  refreshSession: () => Promise<string | null>;
  logout: () => void;
  hasPermission: (permissionCode: string) => boolean;
}

const STORAGE_KEY = 'ezzance_admin_session_v1';

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminUserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AdminUserSession;
          if (
            parsed?.email &&
            parsed?.role &&
            parsed.role !== 'CUSTOMER' &&
            parsed.accessToken &&
            parsed.accessToken !== 'local-dev-token'
          ) {
            setAdmin(parsed);
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setIsLoading(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Protect all admin routes except /login
  useEffect(() => {
    if (isLoading) return;
    if (!admin && pathname !== '/login') {
      router.replace('/login');
    } else if (admin && pathname === '/login') {
      router.replace('/');
    }
  }, [admin, isLoading, pathname, router]);

  const login = async (email: string, password: string): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

    try {
      const res = await fetch(`${apiBase}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      if (res.ok) {
        const payload = (await res.json()) as {
          data?: {
            user: Omit<AdminUserSession, 'accessToken'>;
            accessToken: string;
          };
        };
        if (payload.data?.user) {
          const session: AdminUserSession = {
            ...payload.data.user,
            accessToken: payload.data.accessToken,
          };
          setAdmin(session);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
          notify.success(`Welcome back, ${session.firstName} ${session.lastName}.`);
          router.replace('/');
          return true;
        }
      } else {
        const errPayload = (await res.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        notify.error(errPayload?.error?.message ?? 'Invalid admin credentials.');
        return false;
      }
    } catch {
      notify.error('Could not reach authentication server. Ensure API is running.');
      return false;
    }

    return false;
  };

  const refreshSession = async (): Promise<string | null> => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    try {
      const res = await fetch(`${apiBase}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) return null;
      const payload = (await res.json()) as {
        data?: { accessToken?: string };
      };
      const nextToken = payload.data?.accessToken;
      if (!nextToken) return null;

      setAdmin((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, accessToken: nextToken };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
        return updated;
      });
      return nextToken;
    } catch {
      return null;
    }
  };

  const logout = () => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    void fetch(`${apiBase}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => null);

    setAdmin(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    notify.info('Signed out of Ezzance Admin.');
    router.replace('/login');
  };

  const hasPermission = (permissionCode: string): boolean => {
    if (!admin) return false;
    if (admin.role === 'SUPER_ADMIN') return true;
    return admin.permissions.includes(permissionCode);
  };

  return (
    <AdminAuthContext.Provider
      value={{ admin, isLoading, login, refreshSession, logout, hasPermission }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
