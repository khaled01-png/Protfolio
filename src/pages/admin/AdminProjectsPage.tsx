import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  FolderPlus,
  GripVertical,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  AdminNoticeBanner,
  ConfirmDialog,
  type StatusNotice,
} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {usePortfolioContent} from '../../context/PortfolioContext';

interface AdminProjectRow {
  id: number;
  title: string;
  slug: string;
  shortTitle: string;
  projectNumber: string;
  category: string;
  status: string;
  featured: boolean;
  published: boolean;
  mainImage: string | null;
  order: number;
  updatedAt: string;
}

type StatusFilter = 'all' | 'published' | 'draft' | 'featured';

export function AdminProjectsPage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/projects');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load projects');
      setProjects(data.projects || []);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to fetch projects',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const persistOrder = async (nextList: AdminProjectRow[]) => {
    setProjects(nextList);
    try {
      const res = await adminFetch('/api/admin/projects/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({orderedIds: nextList.map((p) => p.id)}),
      });
      if (!res.ok) throw new Error('Failed to save project order');
      setNotice({type: 'success', message: 'Project order updated.'});
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Order update failed',
      });
      loadProjects();
    }
  };

  const handleDropOnRow = (targetId: number) => {
    if (draggedId === null || draggedId === targetId) return;
    const fromIdx = projects.findIndex((p) => p.id === draggedId);
    const toIdx = projects.findIndex((p) => p.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...projects];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setDraggedId(null);
    persistOrder(updated);
  };

  const moveByOffset = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= projects.length) return;
    const updated = [...projects];
    const [moved] = updated.splice(index, 1);
    updated.splice(nextIdx, 0, moved);
    persistOrder(updated);
  };

  const togglePublish = async (project: AdminProjectRow) => {
    try {
      const res = await adminFetch(`/api/admin/projects/${project.id}/publish`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({published: !project.published}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update publish status');

      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? {...p, published: data.project.published} : p)),
      );
      setNotice({
        type: 'success',
        message: `${project.shortTitle} is now ${data.project.published ? 'published' : 'saved as draft'}.`,
      });
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to toggle publish state',
      });
    }
  };

  const toggleFeature = async (project: AdminProjectRow) => {
    try {
      const res = await adminFetch(`/api/admin/projects/${project.id}/feature`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({featured: !project.featured}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update featured status');

      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? {...p, featured: data.project.featured} : p)),
      );
      setNotice({
        type: 'success',
        message: `${project.shortTitle} ${data.project.featured ? 'marked as featured' : 'removed from featured'}.`,
      });
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to toggle featured state',
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete project');
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setNotice({type: 'success', message: `Deleted "${deleteTarget.title}".`});
      setDeleteTarget(null);
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed',
      });
    } finally {
      setDeleting(false);
    }
  };

  const visibleProjects = projects.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'published' && p.published) ||
      (filter === 'draft' && !p.published) ||
      (filter === 'featured' && p.featured);

    return matchesSearch && matchesFilter;
  });

  const canReorder = filter === 'all' && !search.trim();

  return (
    <AdminLayout
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Projects'}]}
      title="Projects Manager"
      subtitle="Create, edit, publish, feature, and drag-and-drop reorder portfolio case studies."
      actions={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Project</span>
        </Link>
      }
    >
      <div className="space-y-6">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              aria-label="Search projects"
              className="w-full rounded-lg border border-hairline bg-surface pl-9 pr-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-hairline bg-surface-elevated p-1">
            {(['all', 'published', 'draft', 'featured'] as StatusFilter[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  filter === opt
                    ? 'bg-surface text-ink border border-hairline shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {!canReorder && projects.length > 1 && (
          <p className="text-xs text-ink-subtle">
            Clear search and select &ldquo;All&rdquo; to drag-and-drop reorder projects.
          </p>
        )}

        {/* Projects List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 rounded-xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
            <p className="text-sm font-medium text-ink">No matching projects found</p>
            <p className="mt-1 text-xs text-ink-muted">
              Create a new project case study or adjust your active filter.
            </p>
            <Link
              to="/admin/projects/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create First Project</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface">
            {visibleProjects.map((project, index) => (
              <div
                key={project.id}
                draggable={canReorder}
                onDragStart={() => setDraggedId(project.id)}
                onDragOver={(e) => canReorder && e.preventDefault()}
                onDrop={() => canReorder && handleDropOnRow(project.id)}
                className={`flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between transition-colors ${
                  draggedId === project.id ? 'bg-surface-elevated opacity-70' : 'hover:bg-surface-elevated/40'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {canReorder && (
                    <span
                      title="Drag to reorder"
                      className="cursor-grab text-ink-subtle hover:text-ink shrink-0"
                    >
                      <GripVertical className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface-elevated">
                    {project.mainImage ? (
                      <img
                        src={project.mainImage}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-ink-subtle">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-ink-subtle">
                      <span className="font-mono tabular-nums">{project.projectNumber}</span>
                      <span>·</span>
                      <span>{project.category}</span>
                      <span>·</span>
                      <span className="font-mono">/{project.slug}</span>
                    </div>
                    <p className="mt-0.5 font-display text-sm sm:text-base font-semibold text-ink truncate">
                      {project.title}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canReorder && (
                    <div className="flex items-center rounded-lg border border-hairline bg-surface-elevated">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveByOffset(index, -1)}
                        aria-label={`Move ${project.shortTitle} up`}
                        className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={index === projects.length - 1}
                        onClick={() => moveByOffset(index, 1)}
                        aria-label={`Move ${project.shortTitle} down`}
                        className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => togglePublish(project)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      project.published
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {project.published ? 'Published' : 'Draft'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFeature(project)}
                    aria-pressed={project.featured}
                    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      project.featured
                        ? 'border-accent/50 bg-accent/10 text-accent'
                        : 'border-hairline bg-surface-elevated text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{project.featured ? 'Featured' : 'Feature'}</span>
                  </button>

                  {project.published && (
                    <Link
                      to={`/projects?highlight=${project.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </Link>
                  )}

                  <Link
                    to={`/admin/projects/${project.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.title}`}
                    className="inline-flex items-center justify-center rounded-lg border border-hairline bg-surface-elevated p-1.5 text-ink-muted hover:border-red-500/40 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This also removes its gallery records.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
}
