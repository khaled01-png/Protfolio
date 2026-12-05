import {
  ArrowRight,
  Briefcase,
  FolderPlus,
  ImagePlus,
  Layers,
  RefreshCw,
  Settings,
  User,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {AdminNoticeBanner, type StatusNotice} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';

interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  featuredProjects: number;
  totalExperience: number;
  totalSkills: number;
  totalMedia: number;
}

interface RecentUpdate {
  id: string;
  type: string;
  title: string;
  status: string;
  updatedAt: string;
  href: string;
}

export function AdminDashboardPage() {
  const {adminFetch} = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentUpdates, setRecentUpdates] = useState<RecentUpdate[]>([]);
  const [notice, setNotice] = useState<StatusNotice | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await adminFetch('/api/admin/dashboard');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load dashboard overview');
      }
      setStats(data.stats);
      setRecentUpdates(data.recentUpdates || []);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load dashboard',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statCards = stats
    ? [
        {label: 'Total Projects', value: stats.totalProjects, to: '/admin/projects'},
        {label: 'Published Projects', value: stats.publishedProjects, to: '/admin/projects'},
        {label: 'Draft Projects', value: stats.draftProjects, to: '/admin/projects'},
        {label: 'Featured Projects', value: stats.featuredProjects, to: '/admin/projects'},
      ]
    : [];

  return (
    <AdminLayout
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Dashboard'}]}
      title="CMS Overview"
      subtitle="Manage projects, media assets, experience timeline, technical stack, and site settings."
      actions={
        <>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <Link
            to="/admin/projects/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Project</span>
          </Link>
        </>
      }
    >
      <div className="space-y-8">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {/* Primary Project Metrics */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 rounded-xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="rounded-xl border border-hairline bg-surface p-5 transition-colors hover:border-ink/25"
              >
                <p className="text-xs font-medium text-ink-muted">{card.label}</p>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-ink">
                  {card.value}
                </p>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Actions & Recent Updates */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  to: '/admin/projects/new',
                  label: 'Create New Project',
                  meta: 'Add case study, stack, and gallery',
                  icon: FolderPlus,
                },
                {
                  to: '/admin/media',
                  label: 'Upload & Manage Media',
                  meta: `${stats?.totalMedia ?? 0} uploaded assets · Profile & galleries`,
                  icon: ImagePlus,
                },
                {
                  to: '/admin/about',
                  label: 'Edit About & Profile',
                  meta: 'Identity, journey, education & portrait',
                  icon: User,
                },
                {
                  to: '/admin/experience',
                  label: 'Manage Experience',
                  meta: `${stats?.totalExperience ?? 0} timeline entries`,
                  icon: Briefcase,
                },
                {
                  to: '/admin/skills',
                  label: 'Manage Skills & Categories',
                  meta: `${stats?.totalSkills ?? 0} individual skills`,
                  icon: Layers,
                },
                {
                  to: '/admin/settings',
                  label: 'Update Site Settings',
                  meta: 'SEO, social URLs, resume & contact email',
                  icon: Settings,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex items-center justify-between rounded-xl border border-hairline bg-surface px-4 py-3 transition-colors hover:border-ink/25"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{action.label}</p>
                        <p className="text-xs text-ink-subtle truncate">{action.meta}</p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-ink-subtle group-hover:text-ink transition-colors"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">Recent Updates</h2>
            <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
              {loading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-10 rounded-lg bg-surface-elevated animate-pulse" />
                  ))}
                </div>
              ) : recentUpdates.length === 0 ? (
                <div className="p-8 text-center text-sm text-ink-muted">
                  No updates recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-hairline">
                  {recentUpdates.map((item) => (
                    <Link
                      key={item.id}
                      to={item.href}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-elevated/60"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{item.title}</p>
                        <p className="mt-0.5 text-xs text-ink-subtle">
                          {item.type} · {item.status}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-ink-subtle whitespace-nowrap shrink-0">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
