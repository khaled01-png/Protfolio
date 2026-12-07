import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import type {ExperienceItem, ProjectItem, SkillGroup} from '../data/portfolioData';
import {
  getSeedApiAbout,
  getSeedApiExperience,
  getSeedApiProjects,
  getSeedApiSkillCategories,
  SEED_SITE_SETTINGS,
} from '../db/seedData';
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

      const applySettingsPayload = (s: any) => {
        setSettings(s);
        applyDefaultThemeFromSettings(s.defaultTheme);
        if (s.siteTitle) {
          document.title = s.siteTitle;
          const ogTitle = document.querySelector('meta[property="og:title"]');
          if (ogTitle) ogTitle.setAttribute('content', s.siteTitle);
        }
        if (s.siteDescription) {
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', s.siteDescription);
          const ogDesc = document.querySelector('meta[property="og:description"]');
          if (ogDesc) ogDesc.setAttribute('content', s.siteDescription);
        }
      };

      const mapAboutPayload = (rawAbout: any): DynamicAbout => ({
        brandName: rawAbout.brandName,
        shortBrand: rawAbout.shortBrand,
        fullName: rawAbout.fullName,
        headlineRole: rawAbout.headlineRole,
        supportingLine: rawAbout.supportingLine,
        intro: rawAbout.intro,
        journey: Array.isArray(rawAbout.journey) ? rawAbout.journey : [],
        educationTitle: rawAbout.educationTitle,
        educationDetail: rawAbout.educationDetail,
        educationNote: rawAbout.educationNote ?? null,
        milestones: Array.isArray(rawAbout.milestones) ? rawAbout.milestones : [],
        profileImageUrl: rawAbout.profileImageUrl ?? null,
        profileImageAlt: rawAbout.profileImageAlt ?? `${rawAbout.fullName} portrait`,
      });

      const fetchProjects = fetch('/api/projects', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || !Array.isArray(data.projects)) {
            throw new Error(data?.error || 'Failed to load published projects');
          }
          setProjects(data.projects.map(mapApiProject));
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setProjects(getSeedApiProjects().map(mapApiProject));
        })
        .finally(() => {
          if (!signal?.aborted) setProjectsLoading(false);
        });

      const fetchAbout = fetch('/api/about', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (res.status === 404 && data && typeof data.error === 'string') {
            setAbout(null);
            return;
          }
          if (!res.ok || !data || !data.about) {
            throw new Error(data?.error || 'Failed to load profile information');
          }
          setAbout(mapAboutPayload(data.about));
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setAbout(mapAboutPayload(getSeedApiAbout()));
        })
        .finally(() => {
          if (!signal?.aborted) setAboutLoading(false);
        });

      const fetchExperience = fetch('/api/experience', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || !Array.isArray(data.experience)) {
            throw new Error(data?.error || 'Failed to load experience');
          }
          setExperience(
            data.experience.map((e: any) => ({
              id: String(e.id),
              role: e.role,
              organization: e.organization,
              period: e.period,
              location: e.location,
              summary: e.summary,
              focus: Array.isArray(e.focus) ? e.focus : [],
            })),
          );
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setExperience(
            getSeedApiExperience().map((e) => ({
              id: String(e.id),
              role: e.role,
              organization: e.organization,
              period: e.period,
              location: e.location,
              summary: e.summary,
              focus: Array.isArray(e.focus) ? e.focus : [],
            })),
          );
        })
        .finally(() => {
          if (!signal?.aborted) setExperienceLoading(false);
        });

      const fetchSkills = fetch('/api/skills', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || !Array.isArray(data.categories)) {
            throw new Error(data?.error || 'Failed to load skill groups');
          }
          setSkillGroups(
            data.categories.map((c: any) => ({
              id: c.slug || String(c.id),
              title: c.title,
              summary: c.summary,
              items: Array.isArray(c.items) ? c.items : [],
            })),
          );
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setSkillGroups(
            getSeedApiSkillCategories().map((c) => ({
              id: c.slug || String(c.id),
              title: c.title,
              summary: c.summary,
              items: Array.isArray(c.items) ? c.items : [],
            })),
          );
        })
        .finally(() => {
          if (!signal?.aborted) setSkillsLoading(false);
        });

      const fetchSettings = fetch('/api/settings', {signal, cache: 'no-store'})
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (res.status === 404 && data && typeof data.error === 'string') {
            setSettings(null);
            return;
          }
          if (!res.ok || !data || !data.settings) {
            throw new Error(data?.error || 'Failed to load site settings');
          }
          applySettingsPayload(data.settings);
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          applySettingsPayload(SEED_SITE_SETTINGS);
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
      const normalizedSlug = slug.trim().toLowerCase();
      const seedFallback = () => {
        const match = getSeedApiProjects().find((p) => p.slug === normalizedSlug);
        return match
          ? {project: mapApiProject(match), error: null, notFound: false}
          : {project: null, error: null, notFound: true};
      };

      try {
        const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`, {
          signal,
          cache: 'no-store',
        });
        const data = await res.json().catch(() => null);
        if (res.status === 404 && data && typeof data.error === 'string') {
          return {project: null, error: null, notFound: true};
        }
        if (!res.ok || !data || !data.project) {
          return seedFallback();
        }
        return {
          project: mapApiProject(data.project),
          error: null,
          notFound: false,
        };
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return {project: null, error: null, notFound: false};
        }
        return seedFallback();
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
