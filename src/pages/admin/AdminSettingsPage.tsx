import {Save} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {
  AdminNoticeBanner,
  type StatusNotice,
} from '../../components/admin/AdminFeedback';
import {AdminLayout} from '../../components/admin/AdminLayout';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {usePortfolioContent} from '../../context/PortfolioContext';

interface SettingsFormState {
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

export function AdminSettingsPage() {
  const {adminFetch} = useAdminAuth();
  const {refreshPortfolio} = usePortfolioContent();

  const [form, setForm] = useState<SettingsFormState>({
    siteTitle: '',
    siteDescription: '',
    email: '',
    githubUrl: '',
    linkedinUrl: '',
    resumeUrl: '',
    defaultTheme: 'dark',
    ctaTitle: '',
    ctaDescription: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<StatusNotice | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/settings');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load site settings');
      if (data.settings) {
        const s = data.settings;
        setForm({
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
        message: err instanceof Error ? err.message : 'Unable to fetch settings',
      });
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (form.siteTitle.trim().length < 2 || form.siteDescription.trim().length < 5) {
      setNotice({
        type: 'error',
        message: 'Site title and SEO description are required.',
      });
      return;
    }

    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          siteTitle: form.siteTitle.trim(),
          siteDescription: form.siteDescription.trim(),
          email: form.email.trim(),
          githubUrl: form.githubUrl.trim(),
          linkedinUrl: form.linkedinUrl.trim(),
          resumeUrl: form.resumeUrl.trim() || null,
          defaultTheme: form.defaultTheme,
          ctaTitle: form.ctaTitle.trim(),
          ctaDescription: form.ctaDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');

      await refreshPortfolio();
      setNotice({type: 'success', message: 'Site settings and SEO metadata updated.'});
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
      breadcrumbs={[{label: 'Admin', to: '/admin/dashboard'}, {label: 'Settings'}]}
      title="Site Settings"
      subtitle="Manage global SEO metadata, contact email, social URLs, resume link, theme defaults, and CTA copy."
    >
      <div className="space-y-6">
        <AdminNoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-hairline bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-ink">
                SEO &amp; Global Metadata
              </h2>
              <div>
                <label className="block text-xs font-medium text-ink-muted">Site Title</label>
                <input
                  type="text"
                  required
                  value={form.siteTitle}
                  onChange={(e) => setForm((p) => ({...p, siteTitle: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Meta Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.siteDescription}
                  onChange={(e) => setForm((p) => ({...p, siteDescription: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div className="max-w-xs">
                <label className="block text-xs font-medium text-ink-muted">
                  Default Theme Mode
                </label>
                <select
                  value={form.defaultTheme}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      defaultTheme: e.target.value as SettingsFormState['defaultTheme'],
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value="dark">Dark (Default)</option>
                  <option value="light">Light</option>
                  <option value="system">System Preference</option>
                </select>
              </div>
            </section>

            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-ink">
                Contact, Social Links &amp; Resume
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({...p, email: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Resume Link (Optional External PDF)
                  </label>
                  <input
                    type="text"
                    value={form.resumeUrl}
                    onChange={(e) => setForm((p) => ({...p, resumeUrl: e.target.value}))}
                    placeholder="https://... or leave empty to use Resume Modal"
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-muted">GitHub URL</label>
                  <input
                    type="url"
                    required
                    value={form.githubUrl}
                    onChange={(e) => setForm((p) => ({...p, githubUrl: e.target.value}))}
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
                    value={form.linkedinUrl}
                    onChange={(e) => setForm((p) => ({...p, linkedinUrl: e.target.value}))}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-ink">
                Global Call-To-Action Copy
              </h2>
              <div>
                <label className="block text-xs font-medium text-ink-muted">CTA Headline</label>
                <input
                  type="text"
                  required
                  value={form.ctaTitle}
                  onChange={(e) => setForm((p) => ({...p, ctaTitle: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  CTA Supporting Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.ctaDescription}
                  onChange={(e) => setForm((p) => ({...p, ctaDescription: e.target.value}))}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </section>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Saving…' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
