import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {
  AdminNoticeBanner,
  ConfirmDialog,
  type StatusNotice,
} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {usePortfolioContent} from '../../context/PortfolioContext';

interface ExperienceRow {
  id: number;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  focus: string[];
  published: boolean;
  order: number;
}

interface ExperienceFormState {
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  focus: string[];
  published: boolean;
  order: number;
}

const EMPTY_FORM: ExperienceFormState = {
  role: '',
  organization: '',
  period: '',
  location: '',
  summary: '',
  focus: [],
  published: true,
  order: 0,
};

export function AdminExperiencePage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [entries, setEntries] = useState<ExperienceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<ExperienceFormState>(EMPTY_FORM);
  const [focusDraft, setFocusDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/experience');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load experience entries');
      setEntries(data.experience || []);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to fetch experience entries',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const startCreate = () => {
    setEditingId('new');
    setForm({...EMPTY_FORM, order: entries.length});
    setFocusDraft('');
    setNotice(null);
  };

  const startEdit = (row: ExperienceRow) => {
    setEditingId(row.id);
    setForm({
      role: row.role,
      organization: row.organization,
      period: row.period,
      location: row.location,
      summary: row.summary,
      focus: Array.isArray(row.focus) ? row.focus : [],
      published: row.published,
      order: row.order,
    });
    setFocusDraft('');
    setNotice(null);
  };

  const addFocusItem = () => {
    const trimmed = focusDraft.trim();
    if (!trimmed) return;
    setForm((prev) => ({...prev, focus: [...prev.focus, trimmed]}));
    setFocusDraft('');
  };

  const removeFocusItem = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      focus: prev.focus.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (
      form.role.trim().length < 2 ||
      form.organization.trim().length < 2 ||
      form.period.trim().length < 2 ||
      form.summary.trim().length < 5
    ) {
      setNotice({
        type: 'error',
        message: 'Role, organization, dates, and description are required.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        role: form.role.trim(),
        organization: form.organization.trim(),
        period: form.period.trim(),
        location: form.location.trim() || 'Remote',
        summary: form.summary.trim(),
        focus: form.focus.map((f) => f.trim()).filter(Boolean),
        published: form.published,
        order: Number(form.order) || 0,
      };

      const isNew = editingId === 'new';
      const url = isNew
        ? '/api/admin/experience'
        : `/api/admin/experience/${editingId}`;
      const res = await adminFetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save experience entry');

      await loadEntries();
      await refreshPortfolio();
      setEditingId(null);
      setNotice({
        type: 'success',
        message: isNew ? 'Experience entry added.' : 'Experience entry updated.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (row: ExperienceRow) => {
    try {
      const res = await adminFetch(`/api/admin/experience/${row.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({published: !row.published}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update visibility');
      setEntries((prev) =>
        prev.map((item) =>
          item.id === row.id ? {...item, published: data.experience.published} : item,
        ),
      );
      await refreshPortfolio();
      setNotice({
        type: 'success',
        message: `${row.role} is now ${data.experience.published ? 'visible' : 'hidden'}.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update visibility',
      });
    }
  };

  const persistOrder = async (nextList: ExperienceRow[]) => {
    setEntries(nextList);
    try {
      const res = await adminFetch('/api/admin/experience/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({orderedIds: nextList.map((e) => e.id)}),
      });
      if (!res.ok) throw new Error('Failed to save experience order');
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Experience order updated.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed',
      });
      loadEntries();
    }
  };

  const moveByOffset = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    persistOrder(next);
  };

  const handleDrop = (targetId: number) => {
    if (draggedId === null || draggedId === targetId) return;
    const fromIdx = entries.findIndex((e) => e.id === draggedId);
    const toIdx = entries.findIndex((e) => e.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...entries];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setDraggedId(null);
    persistOrder(next);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/experience/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete entry');
      setEntries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) setEditingId(null);
      setNotice({type: 'success', message: `Deleted "${deleteTarget.role}".`});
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

  return (
    <AdminLayout
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Experience'}]}
      title="Experience Management"
      subtitle="Manage companies, roles, dates, descriptions, responsibilities, order, and public visibility."
      actions={
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Experience</span>
        </button>
      }
    >
      <div className="space-y-6">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {editingId !== null && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-accent/40 bg-surface p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                {editingId === 'new' ? 'New Experience Entry' : 'Edit Experience Entry'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Cancel editing"
                className="rounded-lg p-1.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Role / Title</label>
                <input
                  type="text"
                  required
                  value={form.role}
                  onChange={(e) => setForm((p) => ({...p, role: e.target.value}))}
                  placeholder="Software Engineer"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Company / Organization
                </label>
                <input
                  type="text"
                  required
                  value={form.organization}
                  onChange={(e) => setForm((p) => ({...p, organization: e.target.value}))}
                  placeholder="Organization name"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Dates / Period</label>
                <input
                  type="text"
                  required
                  value={form.period}
                  onChange={(e) => setForm((p) => ({...p, period: e.target.value}))}
                  placeholder="e.g. Oct 2024 – Present"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Location</label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm((p) => ({...p, location: e.target.value}))}
                  placeholder="Remote / Dhaka"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted">Description</label>
              <textarea
                rows={3}
                required
                value={form.summary}
                onChange={(e) => setForm((p) => ({...p, summary: e.target.value}))}
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            {/* Responsibilities / Focus areas */}
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-ink-muted">
                Key Responsibilities &amp; Focus Areas
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={focusDraft}
                  onChange={(e) => setFocusDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addFocusItem();
                    }
                  }}
                  placeholder="Add responsibility or technical domain…"
                  className="w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addFocusItem}
                  className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs font-medium text-ink hover:border-ink/25 shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {form.focus.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.focus.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-2.5 py-1 text-xs text-ink"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeFocusItem(idx)}
                        aria-label={`Remove ${item}`}
                        className="text-ink-subtle hover:text-red-500"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
              <label className="inline-flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({...p, published: e.target.checked}))}
                  className="h-4 w-4 accent-accent"
                />
                <span>Visible on public portfolio</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink hover:border-ink/25"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saving ? 'Saving…' : 'Save Entry'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Existing Entries */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-28 rounded-2xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
            <p className="text-sm font-medium text-ink">No experience records yet</p>
            <p className="mt-1 text-xs text-ink-muted">
              Add your engineering roles and timeline milestones.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface">
            {entries.map((row, index) => (
              <div
                key={row.id}
                draggable
                onDragStart={() => setDraggedId(row.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(row.id)}
                className={`flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between transition-colors ${
                  draggedId === row.id ? 'bg-surface-elevated opacity-70' : 'hover:bg-surface-elevated/40'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    title="Drag to reorder"
                    className="mt-1 cursor-grab text-ink-subtle hover:text-ink shrink-0"
                  >
                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                      <span className="font-mono tabular-nums">{row.period}</span>
                      <span>·</span>
                      <span>{row.location}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-ink">
                      {row.role}{' '}
                      <span className="font-normal text-ink-muted">— {row.organization}</span>
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-muted max-w-2xl">
                      {row.summary}
                    </p>
                    {row.focus.length > 0 && (
                      <p className="font-mono text-[11px] text-ink-subtle">
                        {row.focus.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center rounded-lg border border-hairline bg-surface-elevated">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveByOffset(index, -1)}
                      aria-label="Move experience up"
                      className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === entries.length - 1}
                      onClick={() => moveByOffset(index, 1)}
                      aria-label="Move experience down"
                      className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVisibility(row)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      row.published
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {row.published ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/25"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(row)}
                    aria-label={`Delete ${row.role}`}
                    className="rounded-lg border border-hairline bg-surface-elevated p-1.5 text-ink-muted hover:border-red-500/40 hover:text-red-500"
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
        title="Delete Experience Entry"
        description={`Remove "${deleteTarget?.role} — ${deleteTarget?.organization}" permanently?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
}
