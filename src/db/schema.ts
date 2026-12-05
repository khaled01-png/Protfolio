import {relations} from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ArchitectureLayer {
  label: string;
  detail: string;
}

export interface JourneySection {
  heading: string;
  body: string;
}

// 1. AdminUser & AdminSession
export const adminUsers = pgTable(
  'admin_users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').unique(),
    email: text('email').notNull().unique(),
    name: text('name').notNull(),
    passwordHash: text('password_hash'),
    role: text('role').notNull().default('admin'),
    isActive: boolean('is_active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [index('admin_users_email_idx').on(table.email)],
);

export const adminSessions = pgTable(
  'admin_sessions',
  {
    id: serial('id').primaryKey(),
    tokenHash: text('token_hash').notNull().unique(),
    adminUserId: integer('admin_user_id')
      .references(() => adminUsers.id, {onDelete: 'cascade'})
      .notNull(),
    csrfToken: text('csrf_token').notNull(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
    userAgent: text('user_agent'),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [
    index('admin_sessions_token_idx').on(table.tokenHash),
    index('admin_sessions_user_idx').on(table.adminUserId),
    index('admin_sessions_expires_idx').on(table.expiresAt),
  ],
);

// 2. Project & ProjectImage
export const projects = pgTable(
  'projects',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    shortTitle: text('short_title').notNull(),
    description: text('description').notNull(),
    longDescription: text('long_description'),
    projectNumber: text('project_number').notNull(),
    category: text('category').notNull(),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    architectureLayers: jsonb('architecture_layers')
      .$type<ArchitectureLayer[]>()
      .notNull()
      .default([]),
    scopeNotes: jsonb('scope_notes').$type<string[]>().notNull().default([]),
    role: text('role'),
    year: text('year'),
    clientCompany: text('client_company'),
    status: text('status').notNull().default('completed'),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(true),
    githubUrl: text('github_url'),
    liveUrl: text('live_url'),
    caseStudyUrl: text('case_study_url'),
    mainImage: text('main_image'),
    mainImageAlt: text('main_image_alt'),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [
    index('projects_slug_idx').on(table.slug),
    index('projects_published_order_idx').on(table.published, table.order),
    index('projects_featured_idx').on(table.featured),
    index('projects_category_idx').on(table.category),
  ],
);

export const projectImages = pgTable(
  'project_images',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => projects.id, {onDelete: 'cascade'})
      .notNull(),
    url: text('url').notNull(),
    alt: text('alt').notNull().default(''),
    caption: text('caption'),
    mimeType: text('mime_type'),
    format: text('format'),
    width: integer('width'),
    height: integer('height'),
    sizeBytes: integer('size_bytes'),
    isMain: boolean('is_main').notNull().default(false),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [
    index('project_images_project_order_idx').on(table.projectId, table.order),
  ],
);

// 3. Experience
export const experiences = pgTable(
  'experiences',
  {
    id: serial('id').primaryKey(),
    role: text('role').notNull(),
    organization: text('organization').notNull(),
    period: text('period').notNull(),
    location: text('location').notNull(),
    summary: text('summary').notNull(),
    focus: jsonb('focus').$type<string[]>().notNull().default([]),
    published: boolean('published').notNull().default(true),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [index('experiences_published_order_idx').on(table.published, table.order)],
);

// 4. SkillCategory & Skill
export const skillCategories = pgTable(
  'skill_categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    published: boolean('published').notNull().default(true),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [
    index('skill_categories_slug_idx').on(table.slug),
    index('skill_categories_order_idx').on(table.order),
  ],
);

export const skills = pgTable(
  'skills',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .references(() => skillCategories.id, {onDelete: 'cascade'})
      .notNull(),
    name: text('name').notNull(),
    proficiencyNote: text('proficiency_note'),
    published: boolean('published').notNull().default(true),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [index('skills_category_order_idx').on(table.categoryId, table.order)],
);

// 5. About
export const about = pgTable('about', {
  id: serial('id').primaryKey(),
  brandName: text('brand_name').notNull(),
  shortBrand: text('short_brand').notNull(),
  fullName: text('full_name').notNull(),
  headlineRole: text('headline_role').notNull(),
  supportingLine: text('supporting_line').notNull(),
  intro: text('intro').notNull(),
  journey: jsonb('journey').$type<JourneySection[]>().notNull().default([]),
  educationTitle: text('education_title').notNull(),
  educationDetail: text('education_detail').notNull(),
  educationNote: text('education_note'),
  milestones: jsonb('milestones').$type<string[]>().notNull().default([]),
  profileImageUrl: text('profile_image_url'),
  profileImageAlt: text('profile_image_alt'),
  published: boolean('published').notNull().default(true),
  createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
});

// 6. SiteSettings
export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  siteTitle: text('site_title').notNull(),
  siteDescription: text('site_description').notNull(),
  email: text('email').notNull(),
  githubUrl: text('github_url').notNull(),
  linkedinUrl: text('linkedin_url').notNull(),
  resumeUrl: text('resume_url'),
  defaultTheme: text('default_theme').notNull().default('dark'),
  ctaTitle: text('cta_title').notNull(),
  ctaDescription: text('cta_description').notNull(),
  updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
});

// 7. MediaAsset (tracks profile photo, project main images, and gallery uploads)
export const mediaAssets = pgTable(
  'media_assets',
  {
    id: serial('id').primaryKey(),
    purpose: text('purpose').notNull(), // 'profile' | 'project_main' | 'project_gallery'
    projectId: integer('project_id').references(() => projects.id, {
      onDelete: 'set null',
    }),
    filename: text('filename').notNull(),
    url: text('url').notNull(),
    alt: text('alt').notNull().default(''),
    mimeType: text('mime_type').notNull(),
    format: text('format').notNull(), // 'jpg' | 'png' | 'webp' | 'avif'
    sizeBytes: integer('size_bytes').notNull(),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => [
    index('media_assets_purpose_idx').on(table.purpose),
    index('media_assets_project_idx').on(table.projectId),
  ],
);

// Drizzle Relations
export const adminUsersRelations = relations(adminUsers, ({many}) => ({
  sessions: many(adminSessions),
}));

export const adminSessionsRelations = relations(adminSessions, ({one}) => ({
  adminUser: one(adminUsers, {
    fields: [adminSessions.adminUserId],
    references: [adminUsers.id],
  }),
}));

export const projectsRelations = relations(projects, ({many}) => ({
  gallery: many(projectImages),
  mediaAssets: many(mediaAssets),
}));

export const projectImagesRelations = relations(projectImages, ({one}) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}));

export const skillCategoriesRelations = relations(skillCategories, ({many}) => ({
  skills: many(skills),
}));

export const skillsRelations = relations(skills, ({one}) => ({
  category: one(skillCategories, {
    fields: [skills.categoryId],
    references: [skillCategories.id],
  }),
}));
