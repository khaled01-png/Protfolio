import {and, asc, eq} from 'drizzle-orm';
import {Router} from 'express';
import {db, isDatabaseConfigured} from '../db/index.ts';
import {
  about,
  experiences,
  projectImages,
  projects,
  siteSettings,
  skillCategories,
  skills,
} from '../db/schema.ts';
import {ensureSeeded} from '../db/seed.ts';
import {
  getSeedApiAbout,
  getSeedApiExperience,
  getSeedApiProjects,
  getSeedApiSkillCategories,
  SEED_SITE_SETTINGS,
} from '../db/seedData.ts';

export const publicRouter = Router();

function getFilteredSeedProjects(categoryFilter: string | null, featuredOnly: boolean) {
  return getSeedApiProjects().filter((p) => {
    if (categoryFilter && p.category !== categoryFilter) return false;
    if (featuredOnly && !p.featured) return false;
    return true;
  });
}

publicRouter.get('/health', (_req, res) => {
  res.json({ok: true, databaseConfigured: isDatabaseConfigured()});
});

publicRouter.get('/projects', async (req, res) => {
  const categoryFilter =
    typeof req.query.category === 'string' && req.query.category !== 'All'
      ? req.query.category.trim()
      : null;
  const featuredOnly = req.query.featured === 'true';

  if (!isDatabaseConfigured()) {
    return res.json({projects: getFilteredSeedProjects(categoryFilter, featuredOnly)});
  }

  try {
    await ensureSeeded();

    const conditions = [eq(projects.published, true)];
    if (categoryFilter) {
      conditions.push(eq(projects.category, categoryFilter));
    }
    if (featuredOnly) {
      conditions.push(eq(projects.featured, true));
    }

    const projectRows = await db
      .select()
      .from(projects)
      .where(and(...conditions))
      .orderBy(asc(projects.order), asc(projects.id));

    const imageRows = await db
      .select()
      .from(projectImages)
      .orderBy(asc(projectImages.order), asc(projectImages.id));

    const imagesByProject = new Map<number, typeof imageRows>();
    for (const img of imageRows) {
      const list = imagesByProject.get(img.projectId) ?? [];
      list.push(img);
      imagesByProject.set(img.projectId, list);
    }

    const payload = projectRows.map((p) => ({
      ...p,
      gallery: imagesByProject.get(p.id) ?? [],
    }));

    return res.json({projects: payload});
  } catch (err) {
    console.error('Public GET /api/projects failed, serving seed fallback:', err);
    return res.json({projects: getFilteredSeedProjects(categoryFilter, featuredOnly)});
  }
});

publicRouter.get('/projects/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(400).json({error: 'Invalid project slug'});
  }

  if (!isDatabaseConfigured()) {
    const project = getSeedApiProjects().find((p) => p.slug === slug);
    if (!project) {
      return res.status(404).json({error: 'Project not found'});
    }
    return res.json({project});
  }

  try {
    await ensureSeeded();

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.slug, slug), eq(projects.published, true)))
      .limit(1);

    if (!project) {
      return res.status(404).json({error: 'Project not found'});
    }

    const gallery = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, project.id))
      .orderBy(asc(projectImages.order), asc(projectImages.id));

    return res.json({project: {...project, gallery}});
  } catch (err) {
    console.error('Public GET /api/projects/:slug failed, serving seed fallback:', err);
    const project = getSeedApiProjects().find((p) => p.slug === slug);
    if (!project) {
      return res.status(404).json({error: 'Project not found'});
    }
    return res.json({project});
  }
});

publicRouter.get('/about', async (_req, res) => {
  if (!isDatabaseConfigured()) {
    return res.json({about: getSeedApiAbout()});
  }

  try {
    await ensureSeeded();

    const [row] = await db
      .select()
      .from(about)
      .where(eq(about.published, true))
      .orderBy(asc(about.id))
      .limit(1);

    if (!row) {
      return res.status(404).json({error: 'About profile not found'});
    }

    return res.json({about: row});
  } catch (err) {
    console.error('Public GET /api/about failed, serving seed fallback:', err);
    return res.json({about: getSeedApiAbout()});
  }
});

publicRouter.get('/experience', async (_req, res) => {
  if (!isDatabaseConfigured()) {
    return res.json({experience: getSeedApiExperience()});
  }

  try {
    await ensureSeeded();

    const rows = await db
      .select()
      .from(experiences)
      .where(eq(experiences.published, true))
      .orderBy(asc(experiences.order), asc(experiences.id));

    return res.json({experience: rows});
  } catch (err) {
    console.error('Public GET /api/experience failed, serving seed fallback:', err);
    return res.json({experience: getSeedApiExperience()});
  }
});

publicRouter.get('/skills', async (_req, res) => {
  if (!isDatabaseConfigured()) {
    return res.json({categories: getSeedApiSkillCategories()});
  }

  try {
    await ensureSeeded();

    const categories = await db
      .select()
      .from(skillCategories)
      .where(eq(skillCategories.published, true))
      .orderBy(asc(skillCategories.order), asc(skillCategories.id));

    const skillRows = await db
      .select()
      .from(skills)
      .where(eq(skills.published, true))
      .orderBy(asc(skills.order), asc(skills.id));

    const skillsByCategory = new Map<number, typeof skillRows>();
    for (const s of skillRows) {
      const list = skillsByCategory.get(s.categoryId) ?? [];
      list.push(s);
      skillsByCategory.set(s.categoryId, list);
    }

    const payload = categories.map((cat) => ({
      ...cat,
      items: (skillsByCategory.get(cat.id) ?? []).map((s) => s.name),
      skills: skillsByCategory.get(cat.id) ?? [],
    }));

    return res.json({categories: payload});
  } catch (err) {
    console.error('Public GET /api/skills failed, serving seed fallback:', err);
    return res.json({categories: getSeedApiSkillCategories()});
  }
});

publicRouter.get('/settings', async (_req, res) => {
  if (!isDatabaseConfigured()) {
    return res.json({settings: SEED_SITE_SETTINGS});
  }

  try {
    await ensureSeeded();

    const [row] = await db
      .select({
        siteTitle: siteSettings.siteTitle,
        siteDescription: siteSettings.siteDescription,
        email: siteSettings.email,
        githubUrl: siteSettings.githubUrl,
        linkedinUrl: siteSettings.linkedinUrl,
        resumeUrl: siteSettings.resumeUrl,
        defaultTheme: siteSettings.defaultTheme,
        ctaTitle: siteSettings.ctaTitle,
        ctaDescription: siteSettings.ctaDescription,
        updatedAt: siteSettings.updatedAt,
      })
      .from(siteSettings)
      .orderBy(asc(siteSettings.id))
      .limit(1);

    if (!row) {
      return res.status(404).json({error: 'Site settings not found'});
    }

    return res.json({settings: row});
  } catch (err) {
    console.error('Public GET /api/settings failed, serving seed fallback:', err);
    return res.json({settings: SEED_SITE_SETTINGS});
  }
});
