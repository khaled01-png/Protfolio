import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  RefreshCw,
  Trash2,
  UserCheck,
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

interface MediaAssetRow {
  id: number;
  purpose: string;
  projectId: number | null;
  filename: string;
  url: string;
  alt: string;
  mimeType: string;
  format: string;
  sizeBytes: number;
  order: number;
}

interface AdminProjectSummary {
  id: number;
  title: string;
  mainImage: string | null;
  gallery: {id: number; url: string; alt: string; order: number}[];
}

interface AdminAboutSummary {
  fullName: string;
  profileImageUrl: string | null;
  profileImageAlt: string | null;
}

export function AdminMediaPage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [media, setMedia] = useState<MediaAssetRow[]>([]);
  const [projects, setProjects] = useState<AdminProjectSummary[]>([]);
  const [adminAbout, setAdminAbout] = useState<AdminAboutSummary | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [uploadPurpose, setUploadPurpose] = useState<'profile' | 'project_main' | 'project_gallery'>('profile');
  const [altText, setAltText] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRow | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [mediaRes, projRes, aboutRes] = await Promise.all([
        adminFetch('/api/admin/media'),
        adminFetch('/api/admin/projects'),
        adminFetch('/api/admin/about'),
      ]);
      const mediaData = await mediaRes.json();
      const projData = await projRes.json();
      const aboutData = await aboutRes.json();
      if (!mediaRes.ok) throw new Error(mediaData.error || 'Failed to load media');
      if (!projRes.ok) throw new Error(projData.error || 'Failed to load projects');

      setMedia(mediaData.media || []);
      const projList = projData.projects || [];
      setProjects(projList);
      if (aboutRes.ok) {
        setAdminAbout(aboutData.about ?? null);
      }
      if (!selectedProjectId && projList.length > 0) {
        setSelectedProjectId(String(projList[0].id));
      }
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load media library',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch, selectedProjectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpload = async (file: File) => {
    if (uploadPurpose !== 'profile' && !selectedProjectId) {
      setNotice({type: 'error', message: 'Please select a target project first.'});
      return;
    }

    setUploading(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('purpose', uploadPurpose);
      if (uploadPurpose !== 'profile') {
        formData.append('projectId', selectedProjectId);
      }
      if (altText.trim()) {
        formData.append('alt', altText.trim());
      }

      const res = await adminFetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setAltText('');
      await loadData();
      await refreshPortfolio();
      setNotice({type: 'success', message: `Uploaded ${data.media.filename} (${data.media.format.toUpperCase()}).`});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (mediaId: number, file: File) => {
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await adminFetch(`/api/admin/media/${mediaId}/replace`, {
        method: 'PUT',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Replace failed');

      await loadData();
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Media asset replaced cleanly.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Replace failed',
      });
    }
  };

  const handleAssign = async (
    mediaId: number,
    target: 'profile' | 'project_main' | 'project_gallery',
  ) => {
    if (target !== 'profile' && !selectedProjectId) {
      setNotice({type: 'error', message: 'Select a target project first.'});
      return;
    }
    try {
      const res = await adminFetch(`/api/admin/media/${mediaId}/assign`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          target,
          ...(target !== 'profile' ? {projectId: Number(selectedProjectId)} : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Assignment failed');

      await loadData();
      await refreshPortfolio();
      setNotice({type: 'success', message: `Assigned image to ${target.replace('_', ' ')}.`});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Assignment failed',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await adminFetch(`/api/admin/media/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      setMedia((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      await loadData();
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Media asset deleted.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed',
      });
    }
  };

  const clearProfilePhoto = async () => {
    try {
      const res = await adminFetch('/api/admin/about', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({profileImageUrl: null}),
      });
      if (!res.ok) throw new Error('Failed to clear profile photo');
      setAdminAbout((prev) => (prev ? {...prev, profileImageUrl: null} : prev));
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Profile photo cleared (dynamic placeholder active).'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Update failed',
      });
    }
  };

  const selectedProject = projects.find((p) => String(p.id) === selectedProjectId);

  const reorderSelectedGallery = async (idx: number, delta: number) => {
    if (!selectedProject) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= selectedProject.gallery.length) return;
    const nextGallery = [...selectedProject.gallery];
    const [moved] = nextGallery.splice(idx, 1);
    nextGallery.splice(targetIdx, 0, moved);

    try {
      const res = await adminFetch('/api/admin/media/reorder', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          projectId: selectedProject.id,
          orderedIds: nextGallery.map((g) => g.id),
        }),
      });
      if (!res.ok) throw new Error('Failed to reorder gallery');
      await loadData();
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Gallery order saved.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Reorder failed',
      });
    }
  };

  return (
    <AdminLayout
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Media'}]}
      title="Media Manager"
      subtitle="Upload JPG, PNG, WebP, or AVIF assets and manage your single-source profile photo, main project visuals, and galleries."
      actions={
        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      }
    >
      <div className="space-y-8">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {/* Single-Source Profile Photo & Upload Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Profile Photo (Single Source)
              </h2>
              {adminAbout?.profileImageUrl && (
                <button
                  type="button"
                  onClick={clearProfilePhoto}
                  className="text-xs text-ink-muted hover:text-red-500"
                >
                  Use Placeholder
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-hairline bg-surface-elevated">
                {adminAbout?.profileImageUrl ? (
                  <img
                    src={adminAbout.profileImageUrl}
                    alt={adminAbout.profileImageAlt || adminAbout.fullName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-lg font-semibold text-ink-subtle">
                    KR
                  </div>
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-ink">
                  {adminAbout?.profileImageUrl ? 'Active Custom Portrait' : 'Dynamic Placeholder Active'}
                </p>
                <p className="font-mono text-[11px] text-ink-subtle truncate">
                  {adminAbout?.profileImageUrl || 'about.profileImageUrl = null'}
                </p>
                <p className="text-xs text-ink-muted">
                  Synced across Homepage Hero and About Intro automatically.
                </p>
              </div>
            </div>
          </div>

          {/* Upload Form */}
          <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Upload New Image (JPG, PNG, WebP, AVIF)
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Target Purpose</label>
                <select
                  value={uploadPurpose}
                  onChange={(e) => setUploadPurpose(e.target.value as typeof uploadPurpose)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                >
                  <option value="profile">Profile Photo</option>
                  <option value="project_main">Project Main Image</option>
                  <option value="project_gallery">Project Gallery Image</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Target Project</label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Alt Text</label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Descriptive alt text"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-hairline bg-surface-elevated/50 px-4 py-5 text-sm font-medium text-ink transition-colors hover:border-accent">
              <ImagePlus className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>{uploading ? 'Uploading image…' : 'Choose JPG, PNG, WebP, or AVIF file (max 8 MB)'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        {/* Selected Project Gallery Ordering */}
        {selectedProject && (
          <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Gallery Order: {selectedProject.title}
                </h2>
                <p className="text-xs text-ink-muted">
                  Reorder gallery images stored in PostgreSQL for this project.
                </p>
              </div>
            </div>

            {selectedProject.gallery.length === 0 ? (
              <p className="text-xs text-ink-subtle">No gallery images for this project yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {selectedProject.gallery.map((g, idx) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-hairline bg-surface-elevated/50 p-2.5 space-y-2"
                  >
                    <div className="aspect-[16/9] overflow-hidden rounded-lg bg-black">
                      <img
                        src={g.url}
                        alt={g.alt || selectedProject.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-ink-subtle">#{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => reorderSelectedGallery(idx, -1)}
                          aria-label="Move earlier"
                          className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === selectedProject.gallery.length - 1}
                          onClick={() => reorderSelectedGallery(idx, 1)}
                          aria-label="Move later"
                          className="rounded p-1 text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Uploaded Media Library */}
        <section className="space-y-4">
          <h2 className="font-display text-base font-semibold text-ink">
            Uploaded Media Library ({media.length})
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-60 rounded-2xl border border-hairline bg-surface animate-pulse"
                />
              ))}
            </div>
          ) : media.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
              <p className="text-sm font-medium text-ink">No uploaded media files yet</p>
              <p className="mt-1 text-xs text-ink-muted">
                Upload a portrait or project image above to manage, replace, or assign it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {media.map((asset) => (
                <div
                  key={asset.id}
                  className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-4 space-y-3"
                >
                  <div>
                    <div className="aspect-[16/9] overflow-hidden rounded-xl border border-hairline bg-black">
                      <img
                        src={asset.url}
                        alt={asset.alt || asset.filename}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 font-mono text-xs text-ink truncate">{asset.filename}</p>
                    <p className="mt-0.5 text-[11px] text-ink-subtle">
                      {asset.format.toUpperCase()} · {Math.round(asset.sizeBytes / 1024)} KB ·{' '}
                      {asset.purpose}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-hairline pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAssign(asset.id, 'profile')}
                        className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-ink hover:border-ink/25"
                      >
                        <UserCheck className="h-3 w-3" aria-hidden="true" />
                        <span>Set Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAssign(asset.id, 'project_main')}
                        className="rounded-md border border-hairline bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-ink hover:border-ink/25"
                      >
                        Set Project Main
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAssign(asset.id, 'project_gallery')}
                        className="rounded-md border border-hairline bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-ink hover:border-ink/25"
                      >
                        + Gallery
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="cursor-pointer text-xs font-medium text-accent hover:underline">
                        Replace File
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleReplace(asset.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(asset)}
                        aria-label={`Delete ${asset.filename}`}
                        className="rounded p-1 text-ink-muted hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Delete "${deleteTarget?.filename}"? Any profile or project slot pointing to it will be cleared.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
}
