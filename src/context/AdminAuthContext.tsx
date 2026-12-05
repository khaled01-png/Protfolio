import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';

export interface AdminUserSummary {
  id: number;
  email: string;
  name: string;
  role: string;
  uid: string | null;
}

interface AdminAuthContextValue {
  loading: boolean;
  setupRequired: boolean;
  authenticated: boolean;
  admin: AdminUserSummary | null;
  csrfToken: string | null;
  error: string | null;
  refreshStatus: () => Promise<void>;
  setupAdmin: (input: {email: string; name: string; password: string}) => Promise<void>;
  loginWithPassword: (input: {email: string; password: string}) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  adminFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({children}: {children: React.ReactNode}) {
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [admin, setAdmin] = useState<AdminUserSummary | null>(null);
  // Kept strictly in React memory — never in localStorage
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/auth/status', {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to verify admin authentication status');
        setAuthenticated(false);
        setAdmin(null);
        setCsrfToken(null);
      } else {
        setSetupRequired(Boolean(data.setupRequired));
        setAuthenticated(Boolean(data.authenticated));
        setAdmin(data.admin ?? null);
        setCsrfToken(data.csrfToken ?? null);
      }
    } catch {
      setError('Unable to reach authentication service');
      setAuthenticated(false);
      setAdmin(null);
      setCsrfToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const setupAdmin = async (input: {email: string; name: string; password: string}) => {
    setError(null);
    const res = await fetch('/api/admin/auth/setup', {
      method: 'POST',
      credentials: 'include',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create initial admin account');
    }
    setSetupRequired(false);
    setAuthenticated(true);
    setAdmin(data.admin);
    setCsrfToken(data.csrfToken ?? null);
  };

  const loginWithPassword = async (input: {email: string; password: string}) => {
    setError(null);
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Invalid credentials');
    }
    setSetupRequired(false);
    setAuthenticated(true);
    setAdmin(data.admin);
    setCsrfToken(data.csrfToken ?? null);
  };

  const loginWithGoogle = async () => {
    setError(null);
    const [{signInWithPopup}, {auth, googleAuthProvider}] = await Promise.all([
      import('firebase/auth'),
      import('../lib/firebase'),
    ]);
    const cred = await signInWithPopup(auth, googleAuthProvider);
    const idToken = await cred.user.getIdToken();
    const res = await fetch('/api/admin/auth/firebase', {
      method: 'POST',
      credentials: 'include',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({idToken}),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Google sign-in not authorized');
    }
    setSetupRequired(false);
    setAuthenticated(true);
    setAdmin(data.admin);
    setCsrfToken(data.csrfToken ?? null);
  };

  const logout = async () => {
    try {
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          ...(csrfToken ? {'X-CSRF-Token': csrfToken} : {}),
        },
      });
    } finally {
      setAuthenticated(false);
      setAdmin(null);
      setCsrfToken(null);
    }
  };

  const adminFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      const method = (init.method || 'GET').toUpperCase();
      if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) {
        headers.set('X-CSRF-Token', csrfToken);
      }

      const response = await fetch(input, {
        ...init,
        credentials: 'include',
        headers,
      });

      if (response.status === 401) {
        setAuthenticated(false);
        setAdmin(null);
        setCsrfToken(null);
      }

      return response;
    },
    [csrfToken],
  );

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        setupRequired,
        authenticated,
        admin,
        csrfToken,
        error,
        refreshStatus,
        setupAdmin,
        loginWithPassword,
        loginWithGoogle,
        logout,
        adminFetch,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
