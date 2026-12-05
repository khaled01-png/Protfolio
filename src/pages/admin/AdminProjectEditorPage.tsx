import {
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, {useCallback, useEffect, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  AdminNoticeBanner,
  ConfirmDialog,
  type StatusNotice,
} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {usePortfolioContent} from '../../context/PortfolioContext';

interface GalleryImageRow {
  id: number;
  url: string;
  alt: string;
  caption?: string | null;
  order: number;
}

interface ArchitectureLayerRow {
  label: string;
  detail: string;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function AdminProjectEditorPage() {
  const {id} = useParams<{id: string}>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Project fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [projectNumber, setProjectNumber] = useState('04');
  const [category, setCategory] = useState('Full-Stack & IoT');
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [role, setRole] = useState('Software Engineer & Full-Stack Developer');
  const [year, setYear] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [status, setStatus] = useState('completed');
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [caseStudyUrl, setCaseStudyUrl] = useState('');
  const [mainImage, setMainImage] = useState('');
  const [mainImageAlt, setMainImageAlt] = useState('');
  const [order, setOrder] = useState(0);
  const [architectureLayers, setArchitectureLayers] = useState<ArchitectureLayerRow[]>([]);
  const [scopeNotes, setScopeNotes] = useState<string[]>([]);
  const [gallery, setGallery] = useState<GalleryImageRow[]>([]);
  const [dragGalleryId, setDragGalleryId] = useState<number | null>(null);

  const loadProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await adminFetch(`/api/admin/projects/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load project');

      const p = data.project;
      setTitle(p.title || '');
      setSlug(p.slug || '');
      setShortTitle(p.shortTitle || '');
      setDescription(p.description || '');
      setLongDescription(p.longDescription || '');
      setProjectNumber(p.projectNumber || '01');
      setCategory(p.category || 'Full-Stack & IoT');
      setTechnologies(Array.isArray(p.technologies) ? p.technologies : []);
      setRole(p.role || '');
      setYear(p.year || '');
      setClientCompany(p.clientCompany || '');
      setStatus(p.status || 'completed');
      setFeatured(Boolean(p.featured));
      setPublished(Boolean(p.published));
      setGithubUrl(p.githubUrl || '');
      setLiveUrl(p.liveUrl || '');
      setCaseStudyUrl(p.caseStudyUrl || '');
      setMainImage(p.mainImage || '');
      setMainImageAlt(p.mainImageAlt || '');
      setOrder(Number(p.order ?? 0));
      setArchitectureLayers(
        Array.isArray(p.architectureLayers) ? p.architectureLayers : [],
      );
      setScopeNotes(Array.isArray(p.scopeNotes) ? p.scopeNotes : []);
      setGallery(Array.isArray(p.gallery) ? p.gallery : []);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load project',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch, id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  const addTech = () => {
    const clean = techInput.trim();
    if (!clean || technologies.includes(clean)) return;
    setTechnologies((prev) => [...prev, clean]);
    setTechInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const normalizedSlug = slug.trim() || toSlug(title);
    if (!title.trim() || !normalizedSlug || !description.trim()) {
      setNotice({
        type: 'error',
        message: 'Title, slug, and short description are required.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: normalizedSlug,
        shortTitle: shortTitle.trim() || title.trim(),
        description: description.trim(),
        longDescription: longDescription.trim() || null,
        projectNumber: projectNumber.trim() || '01',
        category: category.trim() || 'Operations',
        technologies,
        architectureLayers: architectureLayers.filter(
          (l) => l.label.trim() && l.detail.trim(),
        ),
        scopeNotes: scopeNotes.map((n) => n.trim()).filter(Boolean),
        role: role.trim() || null,
        year: year.trim() || null,
        clientCompany: clientCompany.trim() || null,
        status,
        featured,
        published,
        githubUrl: githubUrl.trim() || null,
        liveUrl: liveUrl.trim() || null,
        caseStudyUrl: caseStudyUrl.trim() || null,
        mainImage: mainImage.trim() || null,
        mainImageAlt: mainImageAlt.trim() || null,
        order: Number(order) || 0,
      };

      const url = isEditing ? `/api/admin/projects/${id}` : '/api/admin/projects';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save project');
      }

      await refreshPortfolio();
      if (!isEditing && data.project?.id) {
        navigate(`/admin/projects/${data.project.id}/edit`, {replace: true});
      } else {
        setNotice({type: 'success', message: 'Project saved to PostgreSQL.'});
      }
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadMainImage = async (file: File) => {
    if (!id) {
      setNotice({
        type: 'error',
        message: 'Save the project first before uploading files directly.',
      });
      return;
    }
    setUploadingMain(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('purpose', 'project_main');
      formData.append('projectId', id);
      formData.append('alt', mainImageAlt || title);

      const res = await adminFetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setMainImage(data.media.url);
      setNotice({type: 'success', message: 'Main image uploaded and attached.'});
      await refreshPortfolio();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed',
      });
    } finally {
      setUploadingMain(false);
    }
  };

  const handleUploadGalleryImage = async (file: File) => {
    if (!id) {
      setNotice({
        type: 'error',
        message: 'Save the project first before uploading gallery images.',
      });
      return;
    }
    setUploadingGallery(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('purpose', 'project_gallery');
      formData.append('projectId', id);
      formData.append('alt', `${title} gallery visual`);

      const res = await adminFetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gallery upload failed');

      await loadProject();
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Gallery image added.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gallery upload failed',
      });
    } finally {
      setUploadingGallery(false);
    }
  };

  const persistGalleryOrder = async (nextGallery: GalleryImageRow[]) => {
    if (!id) return;
    setGallery(nextGallery);
    try {
      const res = await adminFetch('/api/admin/media/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          projectId: Number(id),
          orderedIds: nextGallery.map((g) => g.id),
        }),
      });
      if (!res.ok) throw new Error('Failed to reorder gallery');
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Gallery order saved.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed',
      });
      loadProject();
    }
  };

  const removeGalleryImage = async (imageId: number) => {
    if (!id) return;
    try {
      const res = await adminFetch(`/api/admin/projects/${id}/gallery/${imageId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to remove gallery image');
      setGallery((prev) => prev.filter((g) => g.id !== imageId));
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Gallery image removed.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Remove failed',
      });
    }
  };

  const handleDeleteProject = async () => {
    if (!id) return;
    try {
      const res = await adminFetch(`/api/admin/projects/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete project');
      await refreshPortfolio();
      navigate('/admin/projects', {replace: true});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed',
      });
      setDeleteOpen(false);
    }
  };

  return (
    <AdminLayout
      breadcrumbs={[
        {label: 'Admin', to: '/admin/dashboard'},
        {label: 'Projects', to: '/admin/projects'},
        {label: isEditing ? 'Edit Project' : 'New Project'},
      ]}
      title={isEditing ? `Edit: ${shortTitle || title}` : 'Create Project'}
      subtitle="Configure case-study metadata, technologies, URLs, main image, and gallery."
      actions={
        <>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25 transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-300 hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          )}
        </>
      }
    >
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl border border-hairline bg-surface animate-pulse"
            />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-8">
          <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

          {/* Core Identity & Status */}
          <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Core Details & Visibility
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!isEditing && !slug) {
                      setSlug(toSlug(e.target.value));
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-ink-muted">Slug *</label>
                  <button
                    type="button"
                    onClick={() => setSlug(toSlug(title))}
                    className="text-[11px] text-accent hover:underline"
                  >
                    Generate from title
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(toSlug(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Short Title *</label>
                <input
                  type="text"
                  required
                  value={shortTitle}
                  onChange={(e) => setShortTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Number *</label>
                  <input
                    type="text"
                    required
                    value={projectNumber}
                    onChange={(e) => setProjectNumber(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Order</label>
                  <input
                    type="number"
                    min={0}
                    value={order}
                    onChange={(e) => setOrder(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Year</label>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2026"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Category *</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value="completed">Completed</option>
                  <option value="in-progress">In Progress</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Role</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Client / Company</label>
                <input
                  type="text"
                  value={clientCompany}
                  onChange={(e) => setClientCompany(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-hairline pt-4">
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 rounded accent-accent"
                />
                <span>Published on Public Portfolio</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-accent"
                />
                <span>Featured Case Study</span>
              </label>
            </div>
          </section>

          {/* Descriptions & Technologies */}
          <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Descriptions & Stack
            </h2>

            <div>
              <label className="block text-xs font-medium text-ink-muted">
                Short Description *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted">
                Long Description
              </label>
              <textarea
                rows={4}
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted">Technologies</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTech();
                    }
                  }}
                  placeholder="Add technology (e.g. Flask, React.js)"
                  className="flex-1 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTech}
                  className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              {technologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {technologies.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-2.5 py-1 text-xs font-mono text-ink"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTechnologies((prev) => prev.filter((t) => t !== tech))
                        }
                        aria-label={`Remove ${tech}`}
                        className="text-ink-subtle hover:text-ink"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* URLs & Media */}
          <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Links & Visual Media
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink-muted">GitHub URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Live URL</label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Case Study URL</label>
                <input
                  type="url"
                  value={caseStudyUrl}
                  onChange={(e) => setCaseStudyUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-5 sm:grid-cols-12 items-start">
              <div className="sm:col-span-7 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Main Image Path / URL
                  </label>
                  <input
                    type="text"
                    value={mainImage}
                    onChange={(e) => setMainImage(e.target.value)}
                    placeholder="/uploads/... or /src/assets/images/..."
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Main Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={mainImageAlt}
                    onChange={(e) => setMainImageAlt(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadingMain ? 'Uploading…' : 'Upload Main Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="sr-only"
                      disabled={uploadingMain}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadMainImage(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <Link
                    to="/admin/media"
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Open Media Library →
                  </Link>
                </div>
              </div>

              <div className="sm:col-span-5">
                <div className="aspect-[16/9] overflow-hidden rounded-xl border border-hairline bg-surface-elevated">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={mainImageAlt || title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-ink-subtle">
                      No main image selected
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Project Gallery */}
            {isEditing && (
              <div className="border-t border-hairline pt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">Project Gallery</h3>
                    <p className="text-xs text-ink-muted">
                      Drag cards or use arrows to reorder gallery visuals.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadingGallery ? 'Uploading…' : 'Add Gallery Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="sr-only"
                      disabled={uploadingGallery}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadGalleryImage(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {gallery.length === 0 ? (
                  <p className="text-xs text-ink-subtle">
                    No gallery images attached yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {gallery.map((img, idx) => (
                      <div
                        key={img.id}
                        draggable
                        onDragStart={() => setDragGalleryId(img.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragGalleryId === null || dragGalleryId === img.id) return;
                          const fromIdx = gallery.findIndex((g) => g.id === dragGalleryId);
                          const toIdx = gallery.findIndex((g) => g.id === img.id);
                          if (fromIdx === -1 || toIdx === -1) return;
                          const next = [...gallery];
                          const [moved] = next.splice(fromIdx, 1);
                          next.splice(toIdx, 0, moved);
                          setDragGalleryId(null);
                          persistGalleryOrder(next);
                        }}
                        className="rounded-xl border border-hairline bg-surface-elevated/60 p-2.5 space-y-2"
                      >
                        <div className="aspect-[16/9] overflow-hidden rounded-lg bg-black">
                          <img
                            src={img.url}
                            alt={img.alt || title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                const next = [...gallery];
                                const [m] = next.splice(idx, 1);
                                next.splice(idx - 1, 0, m);
                                persistGalleryOrder(next);
                              }}
                              aria-label="Move gallery image up"
                              className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === gallery.length - 1}
                              onClick={() => {
                                const next = [...gallery];
                                const [m] = next.splice(idx, 1);
                                next.splice(idx + 1, 0, m);
                                persistGalleryOrder(next);
                              }}
                              aria-label="Move gallery image down"
                              className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(img.id)}
                            aria-label="Remove gallery image"
                            className="rounded p-1 text-ink-muted hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Architecture Layers & Scope Notes */}
          <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Architecture Layers & Scope Notes
              </h2>
              <button
                type="button"
                onClick={() =>
                  setArchitectureLayers((prev) => [...prev, {label: '', detail: ''}])
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Architecture Layer</span>
              </button>
            </div>

            {architectureLayers.map((layer, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-hairline bg-surface-elevated/40 p-3.5 sm:grid-cols-12 items-start"
              >
                <input
                  type="text"
                  placeholder="Layer title"
                  value={layer.label}
                  onChange={(e) => {
                    const next = [...architectureLayers];
                    next[idx] = {...next[idx], label: e.target.value};
                    setArchitectureLayers(next);
                  }}
                  className="sm:col-span-4 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Layer detail"
                  value={layer.detail}
                  onChange={(e) => {
                    const next = [...architectureLayers];
                    next[idx] = {...next[idx], detail: e.target.value};
                    setArchitectureLayers(next);
                  }}
                  className="sm:col-span-7 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setArchitectureLayers((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="sm:col-span-1 inline-flex justify-center rounded-lg p-2 text-ink-muted hover:text-red-500"
                  aria-label="Remove layer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}

            <div className="border-t border-hairline pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-ink-muted">Scope Notes</p>
                <button
                  type="button"
                  onClick={() => setScopeNotes((prev) => [...prev, ''])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Scope Note</span>
                </button>
              </div>
              {scopeNotes.map((note, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => {
                      const next = [...scopeNotes];
                      next[idx] = e.target.value;
                      setScopeNotes(next);
                    }}
                    className="flex-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setScopeNotes((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove scope note"
                    className="rounded-lg p-2 text-ink-muted hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Submit Bar */}
          <div className="flex items-center justify-between gap-4 border-t border-hairline pt-6">
            <Link
              to="/admin/projects"
              className="rounded-lg border border-hairline bg-surface px-4 py-2.5 text-xs font-medium text-ink-muted hover:text-ink"
            >
              Back to Projects
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Case Study Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-hairline bg-surface p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-xs text-accent">
                  {projectNumber} · {category}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-ink">
                  {title || 'Untitled Project'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close project preview"
                className="rounded-lg border border-hairline p-2 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {mainImage && (
              <div className="aspect-[16/9] overflow-hidden rounded-xl border border-hairline">
                <img
                  src={mainImage}
                  alt={mainImageAlt || title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
            <p className="font-mono text-xs text-ink-subtle">{technologies.join(' · ')}</p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Project"
        description={`Delete "${title}" permanently from the portfolio database?`}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDeleteProject}
      />
    </AdminLayout>
  );
}
