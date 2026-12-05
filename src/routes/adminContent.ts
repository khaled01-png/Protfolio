import {and, asc, desc, eq} from 'drizzle-orm';
import {Router} from 'express';
import {db} from '../db/index.ts';
import {
  about,
  experiences,
  mediaAssets,
  projectImages,
  projects,
  siteSettings,
  skillCategories,
  skills,
} from '../db/schema.ts';
import {ensureSeeded} from '../db/seed.ts';
import {sanitizeExternalUrl} from '../lib/security.ts';
import {
  aboutInputSchema,
  aboutPatchSchema,
  experienceInputSchema,
  experiencePatchSchema,
  featureToggleSchema,
  projectInputSchema,
  projectPatchSchema,
  publishToggleSchema,
  reorderIdsSchema,
  siteSettingsInputSchema,
  siteSettingsPatchSchema,
  skillCategoryInputSchema,
  skillCategoryPatchSchema,
  skillInputSchema,
  skillPatchSchema,
} from '../lib/validation.ts';
import {requireAdmin} from '../middleware/auth.ts';

export const adminContentRouter = Router();

adminContentRouter.use(requireAdmin);

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

// ============================================================================
// DASHBOARD OVERVIEW ENDPOINT
// ============================================================================

adminContentRouter.get('/dashboard', async (_req, res) => {
  try {
    await ensureSeeded();

    const [allProjects, allExperience, allSkills, allMedia, aboutRows, settingsRows] =
      await Promise.all([
        db.select().from(projects).orderBy(desc(projects.updatedAt)),
        db.select().from(experiences).orderBy(desc(experiences.updatedAt)),
        db.select().from(skills),
        db.select().from(mediaAssets).orderBy(desc(mediaAssets.updatedAt)),
        db.select().from(about).limit(1),
        db.select().from(siteSettings).limit(1),
      ]);

    const totalProjects = allProjects.length;
    const publishedProjects = allProjects.filter((p) => p.published).length;
    const draftProjects = allProjects.filter((p) => !p.published).length;
    const featuredProjects = allProjects.filter((p) => p.featured).length;

    const recentUpdates = [
      ...allProjects.map((p) => ({
        id: `project-${p.id}`,
        type: 'Project' as const,
        title: p.title,
        status: p.published ? 'Published' : 'Draft',
        updatedAt: p.updatedAt,
        href: `/admin/projects/${p.id}/edit`,
      })),
      ...allExperience.map((e) => ({
        id: `experience-${e.id}`,
        type: 'Experience' as const,
        title: `${e.role} — ${e.organization}`,
        status: e.published ? 'Visible' : 'Hidden',
        updatedAt: e.updatedAt,
        href: '/admin/experience',
      })),
      ...allMedia.slice(0, 5).map((m) => ({
        id: `media-${m.id}`,
        type: 'Media' as const,
        title: m.filename,
        status: m.purpose,
        updatedAt: m.updatedAt,
        href: '/admin/media',
      })),
      ...(aboutRows[0]
        ? [
            {
              id: `about-${aboutRows[0].id}`,
              type: 'About' as const,
              title: aboutRows[0].fullName,
              status: aboutRows[0].published ? 'Published' : 'Draft',
              updatedAt: aboutRows[0].updatedAt,
              href: '/admin/about',
            },
          ]
        : []),
      ...(settingsRows[0]
        ? [
            {
              id: `settings-${settingsRows[0].id}`,
              type: 'Settings' as const,
              title: settingsRows[0].siteTitle,
              status: 'Active',
              updatedAt: settingsRows[0].updatedAt,
              href: '/admin/settings',
            },
          ]
        : []),
    ]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 8);

    return res.json({
      stats: {
        totalProjects,
        publishedProjects,
        draftProjects,
        featuredProjects,
        totalExperience: allExperience.length,
        totalSkills: allSkills.length,
        totalMedia: allMedia.length,
      },
      recentUpdates,
    });
  } catch (err) {
    console.error('Admin GET /dashboard failed:', err);
    return res.status(500).json({error: 'Failed to load dashboard overview'});
  }
});

// ============================================================================
// PROJECTS ADMIN ENDPOINTS
// ============================================================================

adminContentRouter.get('/projects', async (_req, res) => {
  try {
    await ensureSeeded();
    const projectRows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.order), asc(projects.id));

    const imageRows = await db
      .select()
      .from(projectImages)
      .orderBy(asc(projectImages.order), asc(projectImages.id));

    const byProject = new Map<number, typeof imageRows>();
    for (const img of imageRows) {
      const list = byProject.get(img.projectId) ?? [];
      list.push(img);
      byProject.set(img.projectId, list);
    }

    return res.json({
      projects: projectRows.map((p) => ({
        ...p,
        gallery: byProject.get(p.id) ?? [],
      })),
    });
  } catch (err) {
    console.error('Admin GET /projects failed:', err);
    return res.status(500).json({error: 'Failed to load projects'});
  }
});

adminContentRouter.get('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  try {
    await ensureSeeded();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    if (!project) return res.status(404).json({error: 'Project not found'});

    const gallery = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, id))
      .orderBy(asc(projectImages.order), asc(projectImages.id));

    return res.json({project: {...project, gallery}});
  } catch (err) {
    console.error('Admin GET /projects/:id failed:', err);
    return res.status(500).json({error: 'Failed to load project'});
  }
});

adminContentRouter.post('/projects', async (req, res) => {
  const parsed = projectInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid project payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [created] = await db
      .insert(projects)
      .values({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .returning();

    return res.status(201).json({project: {...created, gallery: []}});
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('unique') || message.includes('duplicate')) {
      return res.status(409).json({error: 'A project with this slug already exists'});
    }
    console.error('Admin POST /projects failed:', err);
    return res.status(500).json({error: 'Failed to create project'});
  }
});

adminContentRouter.patch('/projects/reorder', async (req, res) => {
  const parsed = reorderIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'orderedIds array is required'});
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        await tx
          .update(projects)
          .set({order: i, updatedAt: new Date()})
          .where(eq(projects.id, parsed.data.orderedIds[i]));
      }
    });
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin PATCH /projects/reorder failed:', err);
    return res.status(500).json({error: 'Failed to reorder projects'});
  }
});

async function handleProjectUpdate(id: number, body: unknown, isPut: boolean) {
  const parsed = isPut
    ? projectInputSchema.safeParse(body)
    : projectPatchSchema.safeParse(body);

  if (!parsed.success) {
    return {
      status: 400,
      payload: {
        error: 'Invalid project update payload',
        details: parsed.error.flatten().fieldErrors,
      },
    };
  }

  const [updated] = await db
    .update(projects)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id))
    .returning();

  if (!updated) {
    return {status: 404, payload: {error: 'Project not found'}};
  }

  const gallery = await db
    .select()
    .from(projectImages)
    .where(eq(projectImages.projectId, id))
    .orderBy(asc(projectImages.order), asc(projectImages.id));

  return {status: 200, payload: {project: {...updated, gallery}}};
}

adminContentRouter.put('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  try {
    const result = await handleProjectUpdate(id, req.body, true);
    return res.status(result.status).json(result.payload);
  } catch (err) {
    console.error('Admin PUT /projects/:id failed:', err);
    return res.status(500).json({error: 'Failed to update project'});
  }
});

adminContentRouter.patch('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  try {
    const result = await handleProjectUpdate(id, req.body, false);
    return res.status(result.status).json(result.payload);
  } catch (err) {
    console.error('Admin PATCH /projects/:id failed:', err);
    return res.status(500).json({error: 'Failed to update project'});
  }
});

adminContentRouter.patch('/projects/:id/publish', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  const parsed = publishToggleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'published boolean is required'});
  }

  try {
    const [updated] = await db
      .update(projects)
      .set({published: parsed.data.published, updatedAt: new Date()})
      .where(eq(projects.id, id))
      .returning();

    if (!updated) return res.status(404).json({error: 'Project not found'});
    return res.json({project: updated});
  } catch (err) {
    console.error('Admin PATCH /projects/:id/publish failed:', err);
    return res.status(500).json({error: 'Failed to update publish status'});
  }
});

adminContentRouter.patch('/projects/:id/feature', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  const parsed = featureToggleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'featured boolean is required'});
  }

  try {
    const [updated] = await db
      .update(projects)
      .set({featured: parsed.data.featured, updatedAt: new Date()})
      .where(eq(projects.id, id))
      .returning();

    if (!updated) return res.status(404).json({error: 'Project not found'});
    return res.json({project: updated});
  } catch (err) {
    console.error('Admin PATCH /projects/:id/feature failed:', err);
    return res.status(500).json({error: 'Failed to update featured status'});
  }
});

adminContentRouter.delete('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  try {
    const [deleted] = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({id: projects.id});

    if (!deleted) return res.status(404).json({error: 'Project not found'});
    return res.json({ok: true, id: deleted.id});
  } catch (err) {
    console.error('Admin DELETE /projects/:id failed:', err);
    return res.status(500).json({error: 'Failed to delete project'});
  }
});

adminContentRouter.post('/projects/:id/gallery', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid project ID'});

  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  const safeUrl = sanitizeExternalUrl(rawUrl);
  const alt = typeof req.body?.alt === 'string' ? req.body.alt.trim().slice(0, 300) : '';
  const caption =
    typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 300) : null;

  if (!safeUrl) {
    return res.status(400).json({error: 'Valid image URL is required'});
  }

  try {
    const [targetProject] = await db
      .select({id: projects.id})
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);
    if (!targetProject) {
      return res.status(404).json({error: 'Project not found'});
    }

    const existing = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, id));

    const [created] = await db
      .insert(projectImages)
      .values({
        projectId: id,
        url: safeUrl,
        alt,
        caption,
        isMain: false,
        order: existing.length,
      })
      .returning();

    return res.status(201).json({image: created});
  } catch (err) {
    console.error('Admin POST /projects/:id/gallery failed:', err);
    return res.status(500).json({error: 'Failed to add gallery image'});
  }
});

adminContentRouter.delete('/projects/:id/gallery/:imageId', async (req, res) => {
  const projectId = parseId(req.params.id);
  const imageId = parseId(req.params.imageId);
  if (!projectId || !imageId) {
    return res.status(400).json({error: 'Invalid project or image ID'});
  }

  try {
    const [deleted] = await db
      .delete(projectImages)
      .where(and(eq(projectImages.id, imageId), eq(projectImages.projectId, projectId)))
      .returning({id: projectImages.id});
    if (!deleted) return res.status(404).json({error: 'Gallery image not found'});
    return res.json({ok: true, id: deleted.id});
  } catch (err) {
    console.error('Admin DELETE /projects/:id/gallery/:imageId failed:', err);
    return res.status(500).json({error: 'Failed to remove gallery image'});
  }
});

// ============================================================================
// ABOUT ADMIN ENDPOINTS
// ============================================================================

adminContentRouter.get('/about', async (_req, res) => {
  try {
    await ensureSeeded();
    const [row] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
    return res.json({about: row ?? null});
  } catch (err) {
    console.error('Admin GET /about failed:', err);
    return res.status(500).json({error: 'Failed to load about record'});
  }
});

adminContentRouter.post('/about', async (req, res) => {
  const parsed = aboutInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid about payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [existing] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
    if (existing) {
      const [updated] = await db
        .update(about)
        .set({...parsed.data, updatedAt: new Date()})
        .where(eq(about.id, existing.id))
        .returning();
      return res.json({about: updated});
    }

    const [created] = await db
      .insert(about)
      .values({...parsed.data, updatedAt: new Date()})
      .returning();
    return res.status(201).json({about: created});
  } catch (err) {
    console.error('Admin POST /about failed:', err);
    return res.status(500).json({error: 'Failed to save about record'});
  }
});

adminContentRouter.put('/about', async (req, res) => {
  const parsed = aboutInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid about payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [existing] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
    if (!existing) {
      const [created] = await db.insert(about).values(parsed.data).returning();
      return res.status(201).json({about: created});
    }
    const [updated] = await db
      .update(about)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(about.id, existing.id))
      .returning();
    return res.json({about: updated});
  } catch (err) {
    console.error('Admin PUT /about failed:', err);
    return res.status(500).json({error: 'Failed to update about record'});
  }
});

adminContentRouter.patch('/about', async (req, res) => {
  const parsed = aboutPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid about patch payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [existing] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
    if (!existing) {
      return res.status(404).json({error: 'About profile has not been initialized yet'});
    }
    const [updated] = await db
      .update(about)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(about.id, existing.id))
      .returning();
    return res.json({about: updated});
  } catch (err) {
    console.error('Admin PATCH /about failed:', err);
    return res.status(500).json({error: 'Failed to update about record'});
  }
});

// ============================================================================
// EXPERIENCE ADMIN ENDPOINTS
// ============================================================================

adminContentRouter.get('/experience', async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(experiences)
      .orderBy(asc(experiences.order), asc(experiences.id));
    return res.json({experience: rows});
  } catch (err) {
    console.error('Admin GET /experience failed:', err);
    return res.status(500).json({error: 'Failed to load experience'});
  }
});

adminContentRouter.post('/experience', async (req, res) => {
  const parsed = experienceInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid experience payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [created] = await db
      .insert(experiences)
      .values({...parsed.data, updatedAt: new Date()})
      .returning();
    return res.status(201).json({experience: created});
  } catch (err) {
    console.error('Admin POST /experience failed:', err);
    return res.status(500).json({error: 'Failed to create experience'});
  }
});

adminContentRouter.patch('/experience/reorder', async (req, res) => {
  const parsed = reorderIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'orderedIds array is required'});
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        await tx
          .update(experiences)
          .set({order: i, updatedAt: new Date()})
          .where(eq(experiences.id, parsed.data.orderedIds[i]));
      }
    });
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin PATCH /experience/reorder failed:', err);
    return res.status(500).json({error: 'Failed to reorder experience entries'});
  }
});

adminContentRouter.put('/experience/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid experience ID'});

  const parsed = experienceInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid experience payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [updated] = await db
      .update(experiences)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(experiences.id, id))
      .returning();
    if (!updated) return res.status(404).json({error: 'Experience entry not found'});
    return res.json({experience: updated});
  } catch (err) {
    console.error('Admin PUT /experience/:id failed:', err);
    return res.status(500).json({error: 'Failed to update experience'});
  }
});

adminContentRouter.patch('/experience/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid experience ID'});

  const parsed = experiencePatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid experience payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [updated] = await db
      .update(experiences)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(experiences.id, id))
      .returning();
    if (!updated) return res.status(404).json({error: 'Experience entry not found'});
    return res.json({experience: updated});
  } catch (err) {
    console.error('Admin PATCH /experience/:id failed:', err);
    return res.status(500).json({error: 'Failed to update experience'});
  }
});

adminContentRouter.delete('/experience/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid experience ID'});

  try {
    const [deleted] = await db
      .delete(experiences)
      .where(eq(experiences.id, id))
      .returning({id: experiences.id});
    if (!deleted) return res.status(404).json({error: 'Experience entry not found'});
    return res.json({ok: true, id: deleted.id});
  } catch (err) {
    console.error('Admin DELETE /experience/:id failed:', err);
    return res.status(500).json({error: 'Failed to delete experience'});
  }
});

// ============================================================================
// SKILLS & SKILL CATEGORIES ADMIN ENDPOINTS
// ============================================================================

adminContentRouter.get('/skills', async (_req, res) => {
  try {
    await ensureSeeded();
    const categories = await db
      .select()
      .from(skillCategories)
      .orderBy(asc(skillCategories.order), asc(skillCategories.id));
    const skillRows = await db
      .select()
      .from(skills)
      .orderBy(asc(skills.order), asc(skills.id));

    const byCategory = new Map<number, typeof skillRows>();
    for (const s of skillRows) {
      const list = byCategory.get(s.categoryId) ?? [];
      list.push(s);
      byCategory.set(s.categoryId, list);
    }

    return res.json({
      categories: categories.map((cat) => ({
        ...cat,
        skills: byCategory.get(cat.id) ?? [],
      })),
    });
  } catch (err) {
    console.error('Admin GET /skills failed:', err);
    return res.status(500).json({error: 'Failed to load skills'});
  }
});

adminContentRouter.post('/skill-categories', async (req, res) => {
  const parsed = skillCategoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid skill category payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [created] = await db
      .insert(skillCategories)
      .values({...parsed.data, updatedAt: new Date()})
      .returning();
    return res.status(201).json({category: created});
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('unique') || message.includes('duplicate')) {
      return res.status(409).json({error: 'Skill category slug already exists'});
    }
    console.error('Admin POST /skill-categories failed:', err);
    return res.status(500).json({error: 'Failed to create skill category'});
  }
});

adminContentRouter.patch('/skill-categories/reorder', async (req, res) => {
  const parsed = reorderIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'orderedIds array is required'});
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        await tx
          .update(skillCategories)
          .set({order: i, updatedAt: new Date()})
          .where(eq(skillCategories.id, parsed.data.orderedIds[i]));
      }
    });
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin PATCH /skill-categories/reorder failed:', err);
    return res.status(500).json({error: 'Failed to reorder skill categories'});
  }
});

adminContentRouter.patch('/skill-categories/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid category ID'});

  const parsed = skillCategoryPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid skill category payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [updated] = await db
      .update(skillCategories)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(skillCategories.id, id))
      .returning();
    if (!updated) return res.status(404).json({error: 'Skill category not found'});
    return res.json({category: updated});
  } catch (err) {
    console.error('Admin PATCH /skill-categories/:id failed:', err);
    return res.status(500).json({error: 'Failed to update skill category'});
  }
});

adminContentRouter.delete('/skill-categories/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid category ID'});

  try {
    const [deleted] = await db
      .delete(skillCategories)
      .where(eq(skillCategories.id, id))
      .returning({id: skillCategories.id});
    if (!deleted) return res.status(404).json({error: 'Skill category not found'});
    return res.json({ok: true, id: deleted.id});
  } catch (err) {
    console.error('Admin DELETE /skill-categories/:id failed:', err);
    return res.status(500).json({error: 'Failed to delete skill category'});
  }
});

adminContentRouter.post('/skills', async (req, res) => {
  const parsed = skillInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid skill payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [created] = await db
      .insert(skills)
      .values({...parsed.data, updatedAt: new Date()})
      .returning();
    return res.status(201).json({skill: created});
  } catch (err) {
    console.error('Admin POST /skills failed:', err);
    return res.status(500).json({error: 'Failed to create skill'});
  }
});

adminContentRouter.patch('/skills/reorder', async (req, res) => {
  const parsed = reorderIdsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'orderedIds array is required'});
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        await tx
          .update(skills)
          .set({order: i, updatedAt: new Date()})
          .where(eq(skills.id, parsed.data.orderedIds[i]));
      }
    });
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin PATCH /skills/reorder failed:', err);
    return res.status(500).json({error: 'Failed to reorder skills'});
  }
});

adminContentRouter.put('/skills/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid skill ID'});

  const parsed = skillInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid skill payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [updated] = await db
      .update(skills)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(skills.id, id))
      .returning();
    if (!updated) return res.status(404).json({error: 'Skill not found'});
    return res.json({skill: updated});
  } catch (err) {
    console.error('Admin PUT /skills/:id failed:', err);
    return res.status(500).json({error: 'Failed to update skill'});
  }
});

adminContentRouter.patch('/skills/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid skill ID'});

  const parsed = skillPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid skill payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [updated] = await db
      .update(skills)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(skills.id, id))
      .returning();
    if (!updated) return res.status(404).json({error: 'Skill not found'});
    return res.json({skill: updated});
  } catch (err) {
    console.error('Admin PATCH /skills/:id failed:', err);
    return res.status(500).json({error: 'Failed to update skill'});
  }
});

adminContentRouter.delete('/skills/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid skill ID'});

  try {
    const [deleted] = await db
      .delete(skills)
      .where(eq(skills.id, id))
      .returning({id: skills.id});
    if (!deleted) return res.status(404).json({error: 'Skill not found'});
    return res.json({ok: true, id: deleted.id});
  } catch (err) {
    console.error('Admin DELETE /skills/:id failed:', err);
    return res.status(500).json({error: 'Failed to delete skill'});
  }
});

// ============================================================================
// SITE SETTINGS ADMIN ENDPOINTS
// ============================================================================

adminContentRouter.get('/settings', async (_req, res) => {
  try {
    await ensureSeeded();
    const [row] = await db
      .select()
      .from(siteSettings)
      .orderBy(asc(siteSettings.id))
      .limit(1);
    return res.json({settings: row ?? null});
  } catch (err) {
    console.error('Admin GET /settings failed:', err);
    return res.status(500).json({error: 'Failed to load site settings'});
  }
});

adminContentRouter.put('/settings', async (req, res) => {
  const parsed = siteSettingsInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid settings payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [existing] = await db
      .select()
      .from(siteSettings)
      .orderBy(asc(siteSettings.id))
      .limit(1);
    if (!existing) {
      const [created] = await db
        .insert(siteSettings)
        .values({...parsed.data, updatedAt: new Date()})
        .returning();
      return res.status(201).json({settings: created});
    }

    const [updated] = await db
      .update(siteSettings)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(siteSettings.id, existing.id))
      .returning();
    return res.json({settings: updated});
  } catch (err) {
    console.error('Admin PUT /settings failed:', err);
    return res.status(500).json({error: 'Failed to update site settings'});
  }
});

adminContentRouter.patch('/settings', async (req, res) => {
  const parsed = siteSettingsPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid settings payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [existing] = await db
      .select()
      .from(siteSettings)
      .orderBy(asc(siteSettings.id))
      .limit(1);
    if (!existing) {
      return res.status(404).json({error: 'Site settings record not found'});
    }

    const [updated] = await db
      .update(siteSettings)
      .set({...parsed.data, updatedAt: new Date()})
      .where(eq(siteSettings.id, existing.id))
      .returning();
    return res.json({settings: updated});
  } catch (err) {
    console.error('Admin PATCH /settings failed:', err);
    return res.status(500).json({error: 'Failed to update site settings'});
  }
});
