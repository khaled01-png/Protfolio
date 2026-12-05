import {
  Briefcase,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {ThemeToggle} from '../ThemeToggle';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface AdminLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const SIDEBAR_LINKS = [
  {to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {to: '/admin/projects', label: 'Projects', icon: FolderKanban},
  {to: '/admin/media', label: 'Media', icon: ImageIcon},
  {to: '/admin/about', label: 'About', icon: User},
  {to: '/admin/experience', label: 'Experience', icon: Briefcase},
  {to: '/admin/skills', label: 'Skills', icon: Layers},
  {to: '/admin/settings', label: 'Settings', icon: Settings},
];

export function AdminLayout({
  breadcrumbs,
  title,
  subtitle,
  actions,
  children,
}: AdminLayoutProps) {
  const {admin, logout} = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', {replace: true});
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between border-b border-hairline pb-4 px-2">
          <Link to="/admin/dashboard" className="font-display text-sm font-semibold text-ink">
            Khaled Md Rabbi CMS
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-md p-1 text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="mt-4 space-y-1">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to ||
              (item.to !== '/admin/dashboard' && location.pathname.startsWith(item.to + '/'));

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? 'bg-surface-elevated text-ink border border-hairline'
                    : 'text-ink-muted hover:bg-surface-elevated/60 hover:text-ink border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-hairline pt-4">
        <Link
          to="/"
          className="flex items-center justify-between rounded-lg border border-hairline bg-surface-elevated/60 px-3 py-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <span>View Public Portfolio</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        {admin && (
          <div className="px-2">
            <p className="truncate text-xs font-medium text-ink">{admin.name}</p>
            <p className="truncate text-[11px] text-ink-subtle">{admin.email}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-muted hover:bg-surface-elevated hover:text-ink transition-colors"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-hairline bg-surface">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-surface border-r border-hairline">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header with Breadcrumbs & Controls */}
        <header className="sticky top-0 z-30 border-b border-hairline bg-surface/90 px-4 sm:px-8 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin sidebar"
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface-elevated text-ink"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0 overflow-x-auto">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-subtle"
                        aria-hidden="true"
                      />
                    )}
                    {crumb.to ? (
                      <Link
                        to={crumb.to}
                        className="text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="font-medium text-ink whitespace-nowrap truncate">
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle variant="compact" />
            </div>
          </div>
        </header>

        {/* Page Title & Contextual Actions */}
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 py-8 focus:outline-none">
          <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
          </div>

          <div className="mt-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
