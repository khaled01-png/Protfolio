import {count, eq, sql} from 'drizzle-orm';
import {db, isDatabaseConfigured} from './index.ts';
import {
  about,
  experiences,
  projectImages,
  projects,
  siteSettings,
  skillCategories,
  skills,
} from './schema.ts';
import {
  SEED_ABOUT_JOURNEY,
  SEED_EDUCATION_RECORD,
  SEED_EXPERIENCE,
  SEED_MILESTONES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILL_GROUPS,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;

async function ensureSchemaTables(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      uid TEXT UNIQUE,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'admin',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      last_login_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS admin_users_email_idx ON admin_users (email);

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id SERIAL PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      admin_user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      csrf_token TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      user_agent TEXT,
      ip_address TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS admin_sessions_token_idx ON admin_sessions (token_hash);
    CREATE INDEX IF NOT EXISTS admin_sessions_user_idx ON admin_sessions (admin_user_id);
    CREATE INDEX IF NOT EXISTS admin_sessions_expires_idx ON admin_sessions (expires_at);

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_title TEXT NOT NULL,
      description TEXT NOT NULL,
      long_description TEXT,
      project_number TEXT NOT NULL,
      category TEXT NOT NULL,
      technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
      architecture_layers JSONB NOT NULL DEFAULT '[]'::jsonb,
      scope_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
      role TEXT,
      year TEXT,
      client_company TEXT,
      status TEXT NOT NULL DEFAULT 'completed',
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      github_url TEXT,
      live_url TEXT,
      case_study_url TEXT,
      main_image TEXT,
      main_image_alt TEXT,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS projects_slug_idx ON projects (slug);
    CREATE INDEX IF NOT EXISTS projects_published_order_idx ON projects (published, "order");
    CREATE INDEX IF NOT EXISTS projects_featured_idx ON projects (featured);
    CREATE INDEX IF NOT EXISTS projects_category_idx ON projects (category);

    CREATE TABLE IF NOT EXISTS project_images (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      alt TEXT NOT NULL DEFAULT '',
      caption TEXT,
      mime_type TEXT,
      format TEXT,
      width INTEGER,
      height INTEGER,
      size_bytes INTEGER,
      is_main BOOLEAN NOT NULL DEFAULT FALSE,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS project_images_project_order_idx ON project_images (project_id, "order");

    CREATE TABLE IF NOT EXISTS experiences (
      id SERIAL PRIMARY KEY,
      role TEXT NOT NULL,
      organization TEXT NOT NULL,
      period TEXT NOT NULL,
      location TEXT NOT NULL,
      summary TEXT NOT NULL,
      focus JSONB NOT NULL DEFAULT '[]'::jsonb,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS experiences_published_order_idx ON experiences (published, "order");

    CREATE TABLE IF NOT EXISTS skill_categories (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS skill_categories_slug_idx ON skill_categories (slug);
    CREATE INDEX IF NOT EXISTS skill_categories_order_idx ON skill_categories ("order");

    CREATE TABLE IF NOT EXISTS skills (
      id SERIAL PRIMARY KEY,
      category_id INTEGER NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      proficiency_note TEXT,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS skills_category_order_idx ON skills (category_id, "order");

    CREATE TABLE IF NOT EXISTS about (
      id SERIAL PRIMARY KEY,
      brand_name TEXT NOT NULL,
      short_brand TEXT NOT NULL,
      full_name TEXT NOT NULL,
      headline_role TEXT NOT NULL,
      supporting_line TEXT NOT NULL,
      intro TEXT NOT NULL,
      journey JSONB NOT NULL DEFAULT '[]'::jsonb,
      education_title TEXT NOT NULL,
      education_detail TEXT NOT NULL,
      education_note TEXT,
      milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
      profile_image_url TEXT,
      profile_image_alt TEXT,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      site_title TEXT NOT NULL,
      site_description TEXT NOT NULL,
      email TEXT NOT NULL,
      github_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      resume_url TEXT,
      default_theme TEXT NOT NULL DEFAULT 'dark',
      cta_title TEXT NOT NULL,
      cta_description TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id SERIAL PRIMARY KEY,
      purpose TEXT NOT NULL,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      filename TEXT NOT NULL,
      url TEXT NOT NULL,
      alt TEXT NOT NULL DEFAULT '',
      mime_type TEXT NOT NULL,
      format TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS media_assets_purpose_idx ON media_assets (purpose);
    CREATE INDEX IF NOT EXISTS media_assets_project_idx ON media_assets (project_id);
  `);
}

async function runIdempotentSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  await ensureSchemaTables();

  const [
    [{value: projectCount}],
    [{value: expCount}],
    [{value: catCount}],
    [{value: aboutCount}],
    [{value: settingsCount}],
  ] = await Promise.all([
    db.select({value: count()}).from(projects),
    db.select({value: count()}).from(experiences),
    db.select({value: count()}).from(skillCategories),
    db.select({value: count()}).from(about),
    db.select({value: count()}).from(siteSettings),
  ]);

  // Only bootstrap on a completely fresh uninitialized database so intentional CMS deletions stay deleted.
  const isFreshDatabase =
    projectCount === 0 &&
    expCount === 0 &&
    catCount === 0 &&
    aboutCount === 0 &&
    settingsCount === 0;

  if (!isFreshDatabase) {
    await db
      .update(siteSettings)
      .set({linkedinUrl: SEED_SITE_SETTINGS.linkedinUrl, updatedAt: new Date()})
      .where(eq(siteSettings.linkedinUrl, 'https://www.linkedin.com'));
    return;
  }

  // 1. Seed Projects & initial main images
  for (let i = 0; i < SEED_PROJECTS.length; i++) {
    const p = SEED_PROJECTS[i];
    const [inserted] = await db
      .insert(projects)
      .values({
        title: p.title,
        slug: p.id,
        shortTitle: p.shortTitle,
        description: p.description,
        longDescription: p.longDescription,
        projectNumber: p.number,
        category: p.category,
        technologies: p.technologies,
        architectureLayers: p.architectureLayers,
        scopeNotes: p.scopeNotes,
        role: p.role,
        year: p.year,
        clientCompany: p.clientCompany,
        status: p.status,
        featured: p.featured,
        published: true,
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        mainImage: p.image,
        mainImageAlt: p.imageAlt,
        order: i,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted && p.image) {
      await db.insert(projectImages).values({
        projectId: inserted.id,
        url: p.image,
        alt: p.imageAlt,
        mimeType: 'image/jpeg',
        format: 'jpg',
        isMain: true,
        order: 0,
      });
    }
  }

  // 2. Seed Experiences
  for (let i = 0; i < SEED_EXPERIENCE.length; i++) {
    const e = SEED_EXPERIENCE[i];
    await db.insert(experiences).values({
      role: e.role,
      organization: e.organization,
      period: e.period,
      location: e.location,
      summary: e.summary,
      focus: e.focus,
      published: true,
      order: i,
    });
  }

  // 3. Seed SkillCategories & Skills
  for (let i = 0; i < SEED_SKILL_GROUPS.length; i++) {
    const group = SEED_SKILL_GROUPS[i];
    const [cat] = await db
      .insert(skillCategories)
      .values({
        slug: group.id,
        title: group.title,
        summary: group.summary,
        published: true,
        order: i,
      })
      .onConflictDoNothing()
      .returning();

    const categoryRow =
      cat ??
      (
        await db
          .select()
          .from(skillCategories)
          .where(eq(skillCategories.slug, group.id))
      )[0];

    if (categoryRow) {
      for (let j = 0; j < group.items.length; j++) {
        await db.insert(skills).values({
          categoryId: categoryRow.id,
          name: group.items[j],
          published: true,
          order: j,
        });
      }
    }
  }

  // 4. Seed About
  await db.insert(about).values({
    brandName: SEED_PROFILE.brand,
    shortBrand: SEED_PROFILE.shortBrand,
    fullName: SEED_PROFILE.fullName,
    headlineRole: SEED_PROFILE.role,
    supportingLine: SEED_PROFILE.supportingLine,
    intro:
      'I design and engineer web applications, backend APIs, databases, and workflow automations with a focus on practical clarity and reliability.',
    journey: SEED_ABOUT_JOURNEY,
    educationTitle: SEED_EDUCATION_RECORD.title,
    educationDetail: SEED_EDUCATION_RECORD.detail,
    educationNote: SEED_EDUCATION_RECORD.note,
    milestones: SEED_MILESTONES,
    profileImageUrl: SEED_PROFILE.photoUrl,
    profileImageAlt: `${SEED_PROFILE.fullName} portrait`,
    published: true,
  });

  // 5. Seed SiteSettings
  await db.insert(siteSettings).values({
    siteTitle: SEED_SITE_SETTINGS.siteTitle,
    siteDescription: SEED_SITE_SETTINGS.siteDescription,
    email: SEED_SITE_SETTINGS.email,
    githubUrl: SEED_SITE_SETTINGS.githubUrl,
    linkedinUrl: SEED_SITE_SETTINGS.linkedinUrl,
    defaultTheme: SEED_SITE_SETTINGS.defaultTheme,
    ctaTitle: SEED_SITE_SETTINGS.ctaTitle,
    ctaDescription: SEED_SITE_SETTINGS.ctaDescription,
  });
}

export async function ensureSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!seedPromise) {
    seedPromise = runIdempotentSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
