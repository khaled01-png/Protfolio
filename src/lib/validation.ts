import {z} from 'zod';

const optionalSafeUrl = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    {message: 'URL must use http(s) or a single-slash relative path'},
  )
  .nullable()
  .optional();

export const adminSetupSchema = z.object({
  email: z.string().trim().email().max(255),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
});

export const firebaseLoginSchema = z.object({
  idToken: z.string().min(20),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case'),
  shortTitle: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1500),
  longDescription: z.string().trim().max(10000).nullable().optional(),
  projectNumber: z.string().trim().min(1).max(20),
  category: z.string().trim().min(2).max(80),
  technologies: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  architectureLayers: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(100),
        detail: z.string().trim().min(1).max(500),
      }),
    )
    .max(12)
    .default([]),
  scopeNotes: z.array(z.string().trim().min(1).max(400)).max(20).default([]),
  role: z.string().trim().max(140).nullable().optional(),
  year: z.string().trim().max(40).nullable().optional(),
  clientCompany: z.string().trim().max(160).nullable().optional(),
  status: z.string().trim().min(2).max(40).default('completed'),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  githubUrl: optionalSafeUrl,
  liveUrl: optionalSafeUrl,
  caseStudyUrl: optionalSafeUrl,
  mainImage: optionalSafeUrl,
  mainImageAlt: z.string().trim().max(300).nullable().optional(),
  order: z.number().int().min(0).max(10000).default(0),
});

export const projectPatchSchema = projectInputSchema.partial();

export const publishToggleSchema = z.object({
  published: z.boolean(),
});

export const featureToggleSchema = z.object({
  featured: z.boolean(),
});

export const reorderIdsSchema = z.object({
  orderedIds: z.array(z.number().int().positive()).min(1).max(200),
});

export const mediaReorderSchema = z.object({
  projectId: z.number().int().positive().optional(),
  orderedIds: z.array(z.number().int().positive()).min(1).max(200),
});

export const experienceInputSchema = z.object({
  role: z.string().trim().min(2).max(180),
  organization: z.string().trim().min(2).max(180),
  period: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(5).max(2000),
  focus: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
});

export const experiencePatchSchema = experienceInputSchema.partial();

export const skillCategoryInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(5).max(1000),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
});

export const skillCategoryPatchSchema = skillCategoryInputSchema.partial();

export const skillInputSchema = z.object({
  categoryId: z.number().int().positive(),
  name: z.string().trim().min(1).max(80),
  proficiencyNote: z.string().trim().max(300).nullable().optional(),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(10000).default(0),
});

export const skillPatchSchema = skillInputSchema.partial();

export const aboutInputSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  shortBrand: z.string().trim().min(2).max(80),
  fullName: z.string().trim().min(2).max(160),
  headlineRole: z.string().trim().min(2).max(200),
  supportingLine: z.string().trim().min(2).max(300),
  intro: z.string().trim().min(5).max(3000),
  journey: z
    .array(
      z.object({
        heading: z.string().trim().min(1).max(120),
        body: z.string().trim().min(1).max(1000),
      }),
    )
    .max(10)
    .default([]),
  educationTitle: z.string().trim().min(2).max(200),
  educationDetail: z.string().trim().min(5).max(1500),
  educationNote: z.string().trim().max(500).nullable().optional(),
  milestones: z.array(z.string().trim().min(2).max(500)).max(25).default([]),
  profileImageUrl: optionalSafeUrl,
  profileImageAlt: z.string().trim().max(300).nullable().optional(),
  published: z.boolean().default(true),
});

export const aboutPatchSchema = aboutInputSchema.partial();

export const siteSettingsInputSchema = z.object({
  siteTitle: z.string().trim().min(2).max(160),
  siteDescription: z.string().trim().min(5).max(500),
  email: z.string().trim().email().max(255),
  githubUrl: z.string().trim().url().max(500),
  linkedinUrl: z.string().trim().url().max(500),
  resumeUrl: optionalSafeUrl,
  defaultTheme: z.enum(['dark', 'light', 'system']).default('dark'),
  ctaTitle: z.string().trim().min(2).max(250),
  ctaDescription: z.string().trim().min(5).max(600),
});

export const siteSettingsPatchSchema = siteSettingsInputSchema.partial();
