import {lazy, Suspense} from 'react';
import {Navigate, Route, Routes} from 'react-router-dom';
import {AdminAuthProvider} from '../../context/AdminAuthContext';
import {ProtectedAdminRoute} from './ProtectedAdminRoute';

const AdminLoginPage = lazy(() =>
  import('../../pages/admin/AdminLoginPage').then((m) => ({default: m.AdminLoginPage})),
);
const AdminDashboardPage = lazy(() =>
  import('../../pages/admin/AdminDashboardPage').then((m) => ({default: m.AdminDashboardPage})),
);
const AdminProjectsPage = lazy(() =>
  import('../../pages/admin/AdminProjectsPage').then((m) => ({default: m.AdminProjectsPage})),
);
const AdminProjectEditorPage = lazy(() =>
  import('../../pages/admin/AdminProjectEditorPage').then((m) => ({
    default: m.AdminProjectEditorPage,
  })),
);
const AdminMediaPage = lazy(() =>
  import('../../pages/admin/AdminMediaPage').then((m) => ({default: m.AdminMediaPage})),
);
const AdminAboutPage = lazy(() =>
  import('../../pages/admin/AdminAboutPage').then((m) => ({default: m.AdminAboutPage})),
);
const AdminExperiencePage = lazy(() =>
  import('../../pages/admin/AdminExperiencePage').then((m) => ({default: m.AdminExperiencePage})),
);
const AdminSkillsPage = lazy(() =>
  import('../../pages/admin/AdminSkillsPage').then((m) => ({default: m.AdminSkillsPage})),
);
const AdminSettingsPage = lazy(() =>
  import('../../pages/admin/AdminSettingsPage').then((m) => ({default: m.AdminSettingsPage})),
);

function AdminRouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-accent" />
    </div>
  );
}

export function AdminRouter() {
  return (
    <AdminAuthProvider>
      <div className="min-h-screen bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-accent-ink"
        >
          Skip to main content
        </a>
        <Suspense fallback={<AdminRouteFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="login" element={<AdminLoginPage />} />
            <Route
              path="dashboard"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="projects"
              element={
                <ProtectedAdminRoute>
                  <AdminProjectsPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="projects/new"
              element={
                <ProtectedAdminRoute>
                  <AdminProjectEditorPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="projects/:id/edit"
              element={
                <ProtectedAdminRoute>
                  <AdminProjectEditorPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="media"
              element={
                <ProtectedAdminRoute>
                  <AdminMediaPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="about"
              element={
                <ProtectedAdminRoute>
                  <AdminAboutPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="experience"
              element={
                <ProtectedAdminRoute>
                  <AdminExperiencePage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="skills"
              element={
                <ProtectedAdminRoute>
                  <AdminSkillsPage />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedAdminRoute>
                  <AdminSettingsPage />
                </ProtectedAdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </Suspense>
      </div>
    </AdminAuthProvider>
  );
}
