import React from 'react';
import {Navigate, useLocation} from 'react-router-dom';
import {useAdminAuth} from '../../context/AdminAuthContext';

export function ProtectedAdminRoute({children}: {children: React.ReactNode}) {
  const {loading, authenticated} = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-hairline border-t-accent" />
          <p className="text-xs font-mono text-ink-muted">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/admin/login" replace state={{from: location.pathname}} />;
  }

  return <>{children}</>;
}
