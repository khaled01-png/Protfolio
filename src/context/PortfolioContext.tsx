import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import type {ExperienceItem, ProjectItem, SkillGroup} from '../data/portfolioData';
import {useTheme} from './ThemeContext';

export interface ProjectGalleryImage {
  id: number;
  url: string;
  alt: string;
  caption?: string | null;
  order: number;
}

export interface DynamicProject extends ProjectItem {
  slug: string;
  shortTitle: string;
  longDescription?: string | null;
  role?: string | null;
  year?: string | null;
  clientCompany?: string | null;
  status?: string;
  featured?: boolean;
  githubUrl?: string | null;
  liveUrl?: string | null;
  caseStudyUrl?: string | null;
  gallery?: ProjectGalleryImage[];
}

export interface DynamicAbout {
  brandName: string;
  shortBrand: string;
  fullName: string;
  headlineRole: string;
  supportingLine: string;
  intro: string;
  journey: {heading: string; body: string}[];
  educationTitle: string;
  educationDetail: string;
  educationNote?: string | null;
  milestones: string[];
  profileImageUrl: string | null;
  profileImageAlt?: string | null;
}

export interface DynamicSettings {
  siteTitle: string;
  siteDescription: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl?: string | null;
  defaultTheme: string;
  ctaTitle: string;
  ctaDescription: string;
}

export interface PortfolioErrors {
  projects: string | null;
  about: string | null;
  experience: string | null;
  skills: string | null;
  settings: string | null;
}

export interface ProjectSlugResult {
  project: DynamicProject | null;
  error: string | null;
  notFound: boolean;
}

interface PortfolioContextValue {
  projects: DynamicProject[];
  featuredProjects: DynamicProject[];
  experience: ExperienceItem[];
  skillGroups: SkillGroup[];
  about: DynamicAbout | null;
  settings: DynamicSettings | null;
  loading: boolean;
  projectsLoading: boolean;
  aboutLoading: boolean;
  experienceLoading: boolean;
  skillsLoading: boolean;
  settingsLoading: boolean;
  errors: PortfolioErrors;
  isHydratedFromApi: boolean;
  refreshPortfolio: () => Promise<void>;
  fetchProjectBySlug: (slug: string, signal?: AbortSignal) => Promise<ProjectSlugResult>;
}

function mapApiProject(p: any): DynamicProject {
  return {
    id: p.slug || String(p.id),
    slug: p.slug || String(p.id),
    number: p.projectNumber || '01',
    title: p.title,
    shortTitle: p.shortTitle || p.title,
    subtitle: p.role || p.category,
    category: p.category,
    description: p.description,
    longDescription: p.longDescription ?? null,
    technologies: Array.isArray(p.technologies) ? p.technologies : [],
    image: p.mainImage || '',
    imageAlt: p.mainImageAlt || p.title,
    architectureLayers: Array.isArray(p.architectureLayers)
      ? p.architectureLayers
      : [],
    scopeNotes: Array.isArray(p.scopeNotes) ? p.scopeNotes : [],
    role: p.role ?? null,
    year: p.year ?? null,
    clientCompany: p.clientCompany ?? null,
    status: p.status ?? 'completed',
    featured: Boolean(p.featured),
    githubUrl: p.githubUrl ?? null,
    liveUrl: p.liveUrl ?? null,
    caseStudyUrl: p.caseStudyUrl ?? null,
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
  };
}

const INITIAL_ERRORS: PortfolioErrors = {
  projects: null,
  about: null,
  experience: null,
  skills: null,
  settings: null,
};

const PortfolioContext = createContext<PortfolioContextValue>({
  projects: [],
  featuredProjects: [],
  experience: [],
  skillGroups: [],
  about: null,
  settings: null,
  loading: true,
  projectsLoading: true,
  aboutLoading: true,
  experienceLoading: true,
  skillsLoading: true,
  settingsLoading: true,
  errors: INITIAL_ERRORS,
  isHydratedFromApi: false,
  refreshPortfolio: async () => undefined,
  fetchProjectBySlug: async () => ({project: null, error: null, notFound: true}),
});

export function PortfolioProvider({children}: {children: React.ReactNode}) {
  const {applyDefaultThemeFromSettings} = useTheme();

  const [projects, setProjects] = useState<DynamicProject[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>([]);
  const [about, setAbout] = useState<DynamicAbout | null>(null);
  const [settings, setSettings] = useState<DynamicSettings | null>(null);

  const [projectsLoading, setProjectsLoading] = useState(true);
  const [aboutLoading, setAboutLoading] = useState(true);
  const [experienceLoading, setExperienceLoading] = useState(true);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [errors, setErrors] = useState<PortfolioErrors>(INITIAL_ERRORS);
  const [isHydratedFromApi, setIsHydratedFromApi] = useState(false);

  const hydrateFromApi = useCallback(
    async (signal?: AbortSignal) => {
      setProjectsLoading(true);
      setAboutLoading(true);
      setExperienceLoading(true);
      setSkillsLoading(true);
      setSettingsLoading(true);

      const nextErrors: PortfolioErrors = {
        projects: null,
        about: null,
        experience: null,
        skills: null,
        settings: null,
      };

      const fetchProjects = fetch('/api/projects', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Failed to load published projects');
          }
          setProjects(
            Array.isArray(data.projects) ? data.projects.map(mapApiProject) : [],
          );
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          nextErrors.projects =
            err instanceof Error ? err.message : 'Unable to load projects';
        })
        .finally(() => {
          if (!signal?.aborted) setProjectsLoading(false);
        });

      const fetchAbout = fetch('/api/about', {signal, cache: 'no-store'})
        .then(async (res) => {
          if (res.status === 404) {
            setAbout(null);
            return;
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Failed to load profile information');
          }
          if (data.about) {
            setAbout({
              brandName: data.about.brandName,
              shortBrand: data.about.shortBrand,
              fullName: data.about.fullName,
              headlineRole: data.about.headlineRole,
              supportingLine: data.about.supportingLine,
              intro: data.about.intro,
              journey: Array.isArray(data.about.journey) ? data.about.journey : [],
              educationTitle: data.about.educationTitle,
              educationDetail: data.about.educationDetail,
              educationNote: data.about.educationNote ?? null,
              milestones: Array.isArray(data.about.milestones)
                ? data.about.milestones
                : [],
              profileImageUrl: data.about.profileImageUrl ?? null,
              profileImageAlt:
                data.about.profileImageAlt ?? `${data.about.fullName} portrait`,
            });
          } else {
            setAbout(null);
          }
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          nextErrors.about =
            err instanceof Error ? err.message : 'Unable to load profile';
        })
        .finally(() => {
          if (!signal?.aborted) setAboutLoading(false);
        });

      const fetchExperience = fetch('/api/experience', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Failed to load experience');
          }
          setExperience(
            Array.isArray(data.experience)
              ? data.experience.map((e: any) => ({
                  id: String(e.id),
                  role: e.role,
                  organization: e.organization,
                  period: e.period,
                  location: e.location,
                  summary: e.summary,
                  focus: Array.isArray(e.focus) ? e.focus : [],
                }))
              : [],
          );
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          nextErrors.experience =
            err instanceof Error ? err.message : 'Unable to load experience';
        })
        .finally(() => {
          if (!signal?.aborted) setExperienceLoading(false);
        });

      const fetchSkills = fetch('/api/skills', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Failed to load skill groups');
          }
          setSkillGroups(
            Array.isArray(data.categories)
              ? data.categories.map((c: any) => ({
                  id: c.slug || String(c.id),
                  title: c.title,
                  summary: c.summary,
                  items: Array.isArray(c.items) ? c.items : [],
                }))
              : [],
          );
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          nextErrors.skills =
            err instanceof Error ? err.message : 'Unable to load technical skills';
        })
        .finally(() => {
          if (!signal?.aborted) setSkillsLoading(false);
        });

      const fetchSettings = fetch('/api/settings', {signal, cache: 'no-store'})
        .then(async (res) => {
          if (res.status === 404) {
            setSettings(null);
            return;
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || 'Failed to load site settings');
          }
          if (data.settings) {
            setSettings(data.settings);
            applyDefaultThemeFromSettings(data.settings.defaultTheme);
            if (data.settings.siteTitle) {
              document.title = data.settings.siteTitle;
              const ogTitle = document.querySelector('meta[property="og:title"]');
              if (ogTitle) ogTitle.setAttribute('content', data.settings.siteTitle);
            }
            if (data.settings.siteDescription) {
              const metaDesc = document.querySelector('meta[name="description"]');
              if (metaDesc) metaDesc.setAttribute('content', data.settings.siteDescription);
              const ogDesc = document.querySelector('meta[property="og:description"]');
              if (ogDesc) ogDesc.setAttribute('content', data.settings.siteDescription);
            }
          }
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          nextErrors.settings =
            err instanceof Error ? err.message : 'Unable to load settings';
        })
        .finally(() => {
          if (!signal?.aborted) setSettingsLoading(false);
        });

      await Promise.all([
        fetchProjects,
        fetchAbout,
        fetchExperience,
        fetchSkills,
        fetchSettings,
      ]);

      if (!signal?.aborted) {
        setErrors(nextErrors);
        setIsHydratedFromApi(true);
      }
    },
    [applyDefaultThemeFromSettings],
  );

  useEffect(() => {
    const controller = new AbortController();
    hydrateFromApi(controller.signal);
    return () => controller.abort();
  }, [hydrateFromApi]);

  const refreshPortfolio = useCallback(async () => {
    await hydrateFromApi();
  }, [hydrateFromApi]);

  const fetchProjectBySlug = useCallback(
    async (slug: string, signal?: AbortSignal): Promise<ProjectSlugResult> => {
      try {
        const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`, {
          signal,
          cache: 'no-store',
        });
        if (res.status === 404) {
          return {project: null, error: null, notFound: true};
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            project: null,
            error: data.error || 'Failed to load project details',
            notFound: false,
          };
        }
        return {
          project: data.project ? mapApiProject(data.project) : null,
          error: null,
          notFound: !data.project,
        };
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return {project: null, error: null, notFound: false};
        }
        return {
          project: null,
          error: err instanceof Error ? err.message : 'Network error loading project',
          notFound: false,
        };
      }
    },
    [],
  );

  const loading =
    projectsLoading ||
    aboutLoading ||
    experienceLoading ||
    skillsLoading ||
    settingsLoading;

  const featuredProjects = projects.filter((p) => Boolean(p.featured));

  return (
    <PortfolioContext.Provider
      value={{
        projects,
        featuredProjects,
        experience,
        skillGroups,
        about,
        settings,
        loading,
        projectsLoading,
        aboutLoading,
        experienceLoading,
        skillsLoading,
        settingsLoading,
        errors,
        isHydratedFromApi,
        refreshPortfolio,
        fetchProjectBySlug,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioContent() {
  return useContext(PortfolioContext);
}
