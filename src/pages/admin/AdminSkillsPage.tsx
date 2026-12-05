import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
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

interface SkillRow {
  id: number;
  categoryId: number;
  name: string;
  proficiencyNote: string | null;
  published: boolean;
  order: number;
}

interface SkillCategoryRow {
  id: number;
  slug: string;
  title: string;
  summary: string;
  published: boolean;
  order: number;
  skills: SkillRow[];
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminSkillsPage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [categories, setCategories] = useState<SkillCategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<StatusNotice | null>(null);

  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catTitle, setCatTitle] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catSummary, setCatSummary] = useState('');
  const [catPublished, setCatPublished] = useState(true);
  const [savingCat, setSavingCat] = useState(false);

  const [newSkillDrafts, setNewSkillDrafts] = useState<Record<number, string>>({});
  const [editingSkill, setEditingSkill] = useState<SkillRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    | {kind: 'category'; item: SkillCategoryRow}
    | {kind: 'skill'; item: SkillRow}
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/skills');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load skills');
      setCategories(data.categories || []);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to fetch skills',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const openNewCategory = () => {
    setEditingCatId(null);
    setCatTitle('');
    setCatSlug('');
    setCatSummary('');
    setCatPublished(true);
    setCatFormOpen(true);
  };

  const openEditCategory = (cat: SkillCategoryRow) => {
    setEditingCatId(cat.id);
    setCatTitle(cat.title);
    setCatSlug(cat.slug);
    setCatSummary(cat.summary);
    setCatPublished(cat.published);
    setCatFormOpen(true);
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const slugValue = (catSlug || toSlug(catTitle)).trim();
    if (catTitle.trim().length < 2 || slugValue.length < 2 || catSummary.trim().length < 5) {
      setNotice({
        type: 'error',
        message: 'Category title, slug, and summary (5+ chars) are required.',
      });
      return;
    }

    setSavingCat(true);
    try {
      const isEdit = editingCatId !== null;
      const res = await adminFetch(
        isEdit ? `/api/admin/skill-categories/${editingCatId}` : '/api/admin/skill-categories',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            title: catTitle.trim(),
            slug: slugValue,
            summary: catSummary.trim(),
            published: catPublished,
            ...(isEdit ? {} : {order: categories.length}),
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save category');

      setCatFormOpen(false);
      await loadSkills();
      await refreshPortfolio();
      setNotice({
        type: 'success',
        message: isEdit ? 'Skill category updated.' : 'Skill category created.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Category save failed',
      });
    } finally {
      setSavingCat(false);
    }
  };

  const toggleCategoryVisibility = async (cat: SkillCategoryRow) => {
    try {
      const res = await adminFetch(`/api/admin/skill-categories/${cat.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({published: !cat.published}),
      });
      if (!res.ok) throw new Error('Failed to toggle category visibility');
      await loadSkills();
      await refreshPortfolio();
      setNotice({
        type: 'success',
        message: `${cat.title} is now ${!cat.published ? 'visible' : 'hidden'}.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Toggle failed',
      });
    }
  };

  const reorderCategory = async (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setCategories(next);

    try {
      const res = await adminFetch('/api/admin/skill-categories/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({orderedIds: next.map((c) => c.id)}),
      });
      if (!res.ok) throw new Error('Failed to save category order');
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Skill category order updated.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed',
      });
      loadSkills();
    }
  };

  const addSkill = async (category: SkillCategoryRow) => {
    const name = (newSkillDrafts[category.id] || '').trim();
    if (!name) return;

    try {
      const res = await adminFetch('/api/admin/skills', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          categoryId: category.id,
          name,
          published: true,
          order: category.skills.length,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add skill');
      setNewSkillDrafts((prev) => ({...prev, [category.id]: ''}));
      await loadSkills();
      await refreshPortfolio();
      setNotice({type: 'success', message: `Added skill "${name}".`});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to add skill',
      });
    }
  };

  const saveSkillEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !editingSkill.name.trim()) return;

    try {
      const res = await adminFetch(`/api/admin/skills/${editingSkill.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: editingSkill.name.trim(),
          categoryId: editingSkill.categoryId,
          proficiencyNote: editingSkill.proficiencyNote?.trim() || null,
          published: editingSkill.published,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update skill');
      setEditingSkill(null);
      await loadSkills();
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Skill updated.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Skill update failed',
      });
    }
  };

  const toggleSkillVisibility = async (skill: SkillRow) => {
    try {
      const res = await adminFetch(`/api/admin/skills/${skill.id}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({published: !skill.published}),
      });
      if (!res.ok) throw new Error('Failed to update skill visibility');
      await loadSkills();
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Toggle failed',
      });
    }
  };

  const reorderSkill = async (category: SkillCategoryRow, idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= category.skills.length) return;
    const nextSkills = [...category.skills];
    const [moved] = nextSkills.splice(idx, 1);
    nextSkills.splice(target, 0, moved);

    setCategories((prev) =>
      prev.map((c) => (c.id === category.id ? {...c, skills: nextSkills} : c)),
    );

    try {
      const res = await adminFetch('/api/admin/skills/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({orderedIds: nextSkills.map((s) => s.id)}),
      });
      if (!res.ok) throw new Error('Failed to reorder skills');
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed',
      });
      loadSkills();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === 'category'
          ? `/api/admin/skill-categories/${deleteTarget.item.id}`
          : `/api/admin/skills/${deleteTarget.item.id}`;
      const res = await adminFetch(endpoint, {method: 'DELETE'});
      if (!res.ok) throw new Error('Delete failed');

      setDeleteTarget(null);
      await loadSkills();
      await refreshPortfolio();
      setNotice({
        type: 'success',
        message:
          deleteTarget.kind === 'category'
            ? `Deleted category "${deleteTarget.item.title}".`
            : `Deleted skill "${deleteTarget.item.name}".`,
      });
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
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Skills'}]}
      title="Skills Management"
      subtitle="Organize technical skill categories, individual skills, ordering, and public visibility."
      actions={
        <button
          type="button"
          onClick={openNewCategory}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Category</span>
        </button>
      }
    >
      <div className="space-y-6">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {/* Category Create/Edit Form */}
        {catFormOpen && (
          <form
            onSubmit={saveCategory}
            className="rounded-2xl border border-accent/40 bg-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                {editingCatId ? 'Edit Skill Category' : 'New Skill Category'}
              </h2>
              <button
                type="button"
                onClick={() => setCatFormOpen(false)}
                aria-label="Close category form"
                className="rounded p-1 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Category Title</label>
                <input
                  type="text"
                  required
                  value={catTitle}
                  onChange={(e) => {
                    setCatTitle(e.target.value);
                    if (!editingCatId) setCatSlug(toSlug(e.target.value));
                  }}
                  placeholder="Backend & API Engineering"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Slug</label>
                <input
                  type="text"
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(toSlug(e.target.value))}
                  placeholder="backend-engineering"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted">Summary</label>
              <textarea
                rows={2}
                required
                value={catSummary}
                onChange={(e) => setCatSummary(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={catPublished}
                  onChange={(e) => setCatPublished(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                <span>Visible on public portfolio</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCatFormOpen(false)}
                  className="rounded-lg border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{savingCat ? 'Saving…' : 'Save Category'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Inline Skill Edit Modal/Bar */}
        {editingSkill && (
          <form
            onSubmit={saveSkillEdit}
            className="rounded-2xl border border-accent/40 bg-surface p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-ink">
                Edit Skill: {editingSkill.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
                className="text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Skill Name</label>
                <input
                  type="text"
                  required
                  value={editingSkill.name}
                  onChange={(e) =>
                    setEditingSkill((s) => (s ? {...s, name: e.target.value} : s))
                  }
                  className="mt-1 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Category</label>
                <select
                  value={editingSkill.categoryId}
                  onChange={(e) =>
                    setEditingSkill((s) =>
                      s ? {...s, categoryId: Number(e.target.value)} : s,
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Optional Note
                </label>
                <input
                  type="text"
                  value={editingSkill.proficiencyNote || ''}
                  onChange={(e) =>
                    setEditingSkill((s) =>
                      s ? {...s, proficiencyNote: e.target.value} : s,
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-4 py-1.5 text-xs font-medium text-accent-ink"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Update Skill</span>
              </button>
            </div>
          </form>
        )}

        {/* Categories List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
            <p className="text-sm font-medium text-ink">No skill categories yet</p>
            <p className="mt-1 text-xs text-ink-muted">
              Create your first skill group to organize your engineering stack.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {categories.map((cat, catIndex) => (
              <section
                key={cat.id}
                className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-subtle">
                      <span className="font-mono">{cat.slug}</span>
                      <span>·</span>
                      <span className="tabular-nums">{cat.skills.length} skills</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                      {cat.title}
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted max-w-2xl">{cat.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="flex items-center rounded-lg border border-hairline bg-surface-elevated">
                      <button
                        type="button"
                        disabled={catIndex === 0}
                        onClick={() => reorderCategory(catIndex, -1)}
                        aria-label={`Move ${cat.title} up`}
                        className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={catIndex === categories.length - 1}
                        onClick={() => reorderCategory(catIndex, 1)}
                        aria-label={`Move ${cat.title} down`}
                        className="p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCategoryVisibility(cat)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        cat.published
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {cat.published ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{cat.published ? 'Visible' : 'Hidden'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink hover:border-ink/25"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget({kind: 'category', item: cat})}
                      aria-label={`Delete ${cat.title}`}
                      className="rounded-lg border border-hairline bg-surface-elevated p-1.5 text-ink-muted hover:border-red-500/40 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Quick Add Skill */}
                <div className="flex gap-2 border-t border-hairline pt-4">
                  <input
                    type="text"
                    value={newSkillDrafts[cat.id] || ''}
                    onChange={(e) =>
                      setNewSkillDrafts((prev) => ({...prev, [cat.id]: e.target.value}))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill(cat);
                      }
                    }}
                    placeholder={`Add skill to ${cat.title}…`}
                    className="w-full max-w-sm rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addSkill(cat)}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/25"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Skill</span>
                  </button>
                </div>

                {/* Skills list */}
                {cat.skills.length === 0 ? (
                  <p className="text-xs text-ink-subtle">No skills in this category yet.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {cat.skills.map((skill, idx) => (
                      <div
                        key={skill.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                          skill.published
                            ? 'border-hairline bg-surface-elevated/50 text-ink'
                            : 'border-amber-500/30 bg-amber-500/5 text-ink-muted'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEditingSkill(skill)}
                          className="truncate text-left font-medium hover:text-accent"
                        >
                          {skill.name}
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => reorderSkill(cat, idx, -1)}
                            aria-label={`Move ${skill.name} earlier`}
                            className="p-0.5 text-ink-subtle hover:text-ink disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cat.skills.length - 1}
                            onClick={() => reorderSkill(cat, idx, 1)}
                            aria-label={`Move ${skill.name} later`}
                            className="p-0.5 text-ink-subtle hover:text-ink disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSkillVisibility(skill)}
                            aria-label={`Toggle visibility for ${skill.name}`}
                            className="p-0.5 text-ink-subtle hover:text-ink"
                          >
                            {skill.published ? (
                              <Eye className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <EyeOff className="h-3 w-3 text-amber-500" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({kind: 'skill', item: skill})}
                            aria-label={`Delete ${skill.name}`}
                            className="p-0.5 text-ink-subtle hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'category' ? 'Delete Skill Category' : 'Delete Skill'
        }
        description={
          deleteTarget?.kind === 'category'
            ? `Delete "${deleteTarget.item.title}" and all skills inside it?`
            : `Delete skill "${deleteTarget?.item.name}"?`
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
}
