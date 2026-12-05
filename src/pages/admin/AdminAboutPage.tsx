import {
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  AdminNoticeBanner,
  type StatusNotice,
} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {usePortfolioContent} from '../../context/PortfolioContext';

interface JourneyEntry {
  heading: string;
  body: string;
}

interface AboutFormState {
  brandName: string;
  shortBrand: string;
  fullName: string;
  headlineRole: string;
  supportingLine: string;
  intro: string;
  journey: JourneyEntry[];
  educationTitle: string;
  educationDetail: string;
  educationNote: string;
  milestones: string[];
  profileImageUrl: string;
  profileImageAlt: string;
  published: boolean;
}

interface SocialSettingsSlice {
  siteTitle: string;
  siteDescription: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  defaultTheme: 'dark' | 'light' | 'system';
  ctaTitle: string;
  ctaDescription: string;
}

export function AdminAboutPage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [form, setForm] = useState<AboutFormState>({
    brandName: '',
    shortBrand: '',
    fullName: '',
    headlineRole: '',
    supportingLine: '',
    intro: '',
    journey: [],
    educationTitle: '',
    educationDetail: '',
    educationNote: '',
    milestones: [],
    profileImageUrl: '',
    profileImageAlt: '',
    published: true,
  });
  const [settingsSlice, setSettingsSlice] = useState<SocialSettingsSlice | null>(null);
  const [newMilestone, setNewMilestone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [notice, setNotice] = useState<StatusNotice | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [aboutRes, settingsRes] = await Promise.all([
        adminFetch('/api/admin/about'),
        adminFetch('/api/admin/settings'),
      ]);
      const aboutData = await aboutRes.json();
      const settingsData = await settingsRes.json();

      if (!aboutRes.ok) throw new Error(aboutData.error || 'Failed to load profile');
      if (!settingsRes.ok) throw new Error(settingsData.error || 'Failed to load settings');

      if (aboutData.about) {
        const a = aboutData.about;
        setForm({
          brandName: a.brandName || '',
          shortBrand: a.shortBrand || '',
          fullName: a.fullName || '',
          headlineRole: a.headlineRole || '',
          supportingLine: a.supportingLine || '',
          intro: a.intro || '',
          journey: Array.isArray(a.journey) ? a.journey : [],
          educationTitle: a.educationTitle || '',
          educationDetail: a.educationDetail || '',
          educationNote: a.educationNote || '',
          milestones: Array.isArray(a.milestones) ? a.milestones : [],
          profileImageUrl: a.profileImageUrl || '',
          profileImageAlt: a.profileImageAlt || '',
          published: Boolean(a.published),
        });
      }

      if (settingsData.settings) {
        const s = settingsData.settings;
        setSettingsSlice({
          siteTitle: s.siteTitle || '',
          siteDescription: s.siteDescription || '',
          email: s.email || '',
          githubUrl: s.githubUrl || '',
          linkedinUrl: s.linkedinUrl || '',
          resumeUrl: s.resumeUrl || '',
          defaultTheme:
            s.defaultTheme === 'light' || s.defaultTheme === 'system'
              ? s.defaultTheme
              : 'dark',
          ctaTitle: s.ctaTitle || '',
          ctaDescription: s.ctaDescription || '',
        });
      }
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load About data',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('purpose', 'profile');
      if (form.profileImageAlt.trim()) {
        formData.append('alt', form.profileImageAlt.trim());
      }

      const res = await adminFetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload profile photo');

      setForm((prev) => ({
        ...prev,
        profileImageUrl: data.media.url,
        profileImageAlt: prev.profileImageAlt || `${prev.fullName} portrait`,
      }));
      await refreshPortfolio();
      setNotice({type: 'success', message: 'Profile photo updated across the site.'});
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Photo upload failed',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const addJourneySection = () => {
    setForm((prev) => ({
      ...prev,
      journey: [...prev.journey, {heading: '', body: ''}],
    }));
  };

  const updateJourney = (index: number, field: keyof JourneyEntry, value: string) => {
    setForm((prev) => ({
      ...prev,
      journey: prev.journey.map((item, idx) =>
        idx === index ? {...item, [field]: value} : item,
      ),
    }));
  };

  const removeJourney = (index: number) => {
    setForm((prev) => ({
      ...prev,
      journey: prev.journey.filter((_, idx) => idx !== index),
    }));
  };

  const addMilestone = () => {
    const trimmed = newMilestone.trim();
    if (!trimmed) return;
    setForm((prev) => ({...prev, milestones: [...prev.milestones, trimmed]}));
    setNewMilestone('');
  };

  const removeMilestone = (index: number) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (form.fullName.trim().length < 2 || form.intro.trim().length < 5) {
      setNotice({
        type: 'error',
        message: 'Full name and introduction are required.',
      });
      return;
    }

    const cleanedJourney = form.journey.filter(
      (j) => j.heading.trim() && j.body.trim(),
    );

    setSaving(true);
    try {
      const aboutRes = await adminFetch('/api/admin/about', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          brandName: form.brandName.trim(),
          shortBrand: form.shortBrand.trim(),
          fullName: form.fullName.trim(),
          headlineRole: form.headlineRole.trim(),
          supportingLine: form.supportingLine.trim(),
          intro: form.intro.trim(),
          journey: cleanedJourney,
          educationTitle: form.educationTitle.trim(),
          educationDetail: form.educationDetail.trim(),
          educationNote: form.educationNote.trim() || null,
          milestones: form.milestones.map((m) => m.trim()).filter(Boolean),
          profileImageUrl: form.profileImageUrl.trim() || null,
          profileImageAlt: form.profileImageAlt.trim() || null,
          published: form.published,
        }),
      });
      const aboutData = await aboutRes.json();
      if (!aboutRes.ok) throw new Error(aboutData.error || 'Failed to save About profile');

      if (settingsSlice) {
        const settingsRes = await adminFetch('/api/admin/settings', {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            email: settingsSlice.email.trim(),
            githubUrl: settingsSlice.githubUrl.trim(),
            linkedinUrl: settingsSlice.linkedinUrl.trim(),
            resumeUrl: settingsSlice.resumeUrl.trim() || null,
          }),
        });
        const settingsData = await settingsRes.json();
        if (!settingsRes.ok) {
          throw new Error(settingsData.error || 'About saved, but social links failed validation');
        }
      }

      await refreshPortfolio();
      setNotice({
        type: 'success',
        message: 'About profile, engineering journey, and social links saved.',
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

  return (
    <AdminLayout
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'About'}]}
      title="About Management"
      subtitle="Manage your identity, Software Engineering journey, education milestones, single-source profile photo, social links, and resume URL."
      actions={
        <Link
          to="/about"
          className="rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-ink/25"
        >
          View /about
        </Link>
      }
    >
      <div className="space-y-6">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Core Identity & Photo */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-ink">
                  Identity &amp; Introduction
                </h2>
                <label className="inline-flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((p) => ({...p, published: e.target.checked}))}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>Published on Public Site</span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Brand Name</label>
                  <input
                    type="text"
                    required
                    value={form.brandName}
                    onChange={(e) => setForm((p) => ({...p, brandName: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Short Brand</label>
                  <input
                    type="text"
                    required
                    value={form.shortBrand}
                    onChange={(e) => setForm((p) => ({...p, shortBrand: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({...p, fullName: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Headline Role</label>
                  <input
                    type="text"
                    required
                    value={form.headlineRole}
                    onChange={(e) => setForm((p) => ({...p, headlineRole: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Supporting Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={form.supportingLine}
                    onChange={(e) => setForm((p) => ({...p, supportingLine: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">Introduction</label>
                <textarea
                  rows={3}
                  required
                  value={form.intro}
                  onChange={(e) => setForm((p) => ({...p, intro: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              {/* Single-source Profile Photo */}
              <div className="rounded-xl border border-hairline bg-surface-elevated/40 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-hairline bg-surface">
                      {form.profileImageUrl ? (
                        <img
                          src={form.profileImageUrl}
                          alt={form.profileImageAlt || form.fullName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-display text-sm font-semibold text-ink-subtle">
                          KR
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink">
                        Single-Source Profile Photo
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Used on both Homepage Hero and About Intro. Leave empty to display the KR monogram placeholder.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hairline bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-ink/25">
                          <ImagePlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span>{uploadingPhoto ? 'Uploading…' : 'Upload Portrait'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            className="sr-only"
                            disabled={uploadingPhoto}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handlePhotoUpload(file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {form.profileImageUrl && (
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({...p, profileImageUrl: ''}))}
                            className="rounded-md border border-hairline px-2.5 py-1 text-xs text-ink-muted hover:text-red-500"
                          >
                            Clear Photo
                          </button>
                        )}
                        <Link
                          to="/admin/media"
                          className="text-xs text-accent hover:underline"
                        >
                          Open Media Library
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Software Engineering Journey */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    Software Engineering Journey
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Editorial sections explaining your engineering background and progression.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addJourneySection}
                  className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/25"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Chapter</span>
                </button>
              </div>

              {form.journey.length === 0 ? (
                <p className="text-xs text-ink-subtle">No journey chapters yet. Add one above.</p>
              ) : (
                <div className="space-y-4">
                  {form.journey.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-hairline bg-surface-elevated/40 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-ink-subtle">
                          Chapter {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeJourney(idx)}
                          aria-label={`Remove chapter ${idx + 1}`}
                          className="rounded p-1 text-ink-muted hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={entry.heading}
                        onChange={(e) => updateJourney(idx, 'heading', e.target.value)}
                        placeholder="Chapter heading"
                        className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={entry.body}
                        onChange={(e) => updateJourney(idx, 'body', e.target.value)}
                        placeholder="Chapter narrative"
                        className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Education & Milestones */}
            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
              <h2 className="font-display text-base font-semibold text-ink">
                Education &amp; Engineering Milestones
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Education Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.educationTitle}
                    onChange={(e) => setForm((p) => ({...p, educationTitle: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Education Note
                  </label>
                  <input
                    type="text"
                    value={form.educationNote}
                    onChange={(e) => setForm((p) => ({...p, educationNote: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Education Detail
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.educationDetail}
                  onChange={(e) => setForm((p) => ({...p, educationDetail: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="space-y-3 border-t border-hairline pt-4">
                <label className="block text-xs font-medium text-ink-muted">
                  Profile Milestones
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMilestone();
                      }
                    }}
                    placeholder="Add a factual engineering milestone…"
                    className="w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface-elevated px-3 py-2 text-xs font-medium text-ink hover:border-ink/25 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>

                {form.milestones.length > 0 && (
                  <ul className="space-y-2">
                    {form.milestones.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface-elevated/40 px-3 py-2 text-xs text-ink"
                      >
                        <input
                          type="text"
                          value={item}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              milestones: p.milestones.map((m, i) =>
                                i === idx ? e.target.value : m,
                              ),
                            }))
                          }
                          className="w-full bg-transparent text-xs text-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeMilestone(idx)}
                          aria-label="Remove milestone"
                          className="text-ink-subtle hover:text-red-500"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Social Links & Resume URL */}
            {settingsSlice && (
              <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    Social Links &amp; Resume
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Synced with global site settings across navigation, footer, and About page.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      required
                      value={settingsSlice.email}
                      onChange={(e) =>
                        setSettingsSlice((s) => (s ? {...s, email: e.target.value} : s))
                      }
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      External Resume PDF URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={settingsSlice.resumeUrl}
                      onChange={(e) =>
                        setSettingsSlice((s) => (s ? {...s, resumeUrl: e.target.value} : s))
                      }
                      placeholder="https://... or /uploads/resume.pdf"
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      required
                      value={settingsSlice.githubUrl}
                      onChange={(e) =>
                        setSettingsSlice((s) => (s ? {...s, githubUrl: e.target.value} : s))
                      }
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      required
                      value={settingsSlice.linkedinUrl}
                      onChange={(e) =>
                        setSettingsSlice((s) => (s ? {...s, linkedinUrl: e.target.value} : s))
                      }
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              </section>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Saving…' : 'Save About & Profile'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
