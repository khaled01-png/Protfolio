import {count, eq} from 'drizzle-orm';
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
  SEED_SKILL_GROUPS,
} from './seedData.ts';

let seedPromise: Promise<void> | null = null;

async function runIdempotentSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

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
    siteTitle: 'Khaled Md Rabbi — Software Engineer & AI Automation',
    siteDescription:
      'Portfolio of Khaled Md Rabbi — Software Engineer, Full-Stack Developer, and AI Automation Engineer building software, automation, and AI-powered systems.',
    email: SEED_PROFILE.email,
    githubUrl: SEED_PROFILE.githubUrl,
    linkedinUrl: SEED_PROFILE.linkedinUrl,
    defaultTheme: 'dark',
    ctaTitle: 'Available for software engineering, full-stack systems & AI automation.',
    ctaDescription:
      'Open to engineering collaborations, remote product teams, and practical workflow automation builds.',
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
