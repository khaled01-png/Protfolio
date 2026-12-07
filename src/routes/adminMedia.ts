import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {and, asc, eq} from 'drizzle-orm';
import {Router} from 'express';
import multer from 'multer';
import {db} from '../db/index.ts';
import {about, mediaAssets, projectImages, projects} from '../db/schema.ts';
import {detectImageSignature} from '../lib/security.ts';
import {mediaReorderSchema} from '../lib/validation.ts';
import {requireAdmin} from '../middleware/auth.ts';

export const adminMediaRouter = Router();

adminMediaRouter.use(requireAdmin);

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export function getMediaUploadDir(): string {
  const configured = process.env.MEDIA_UPLOAD_DIR?.trim();
  if (configured) {
    return path.resolve(process.cwd(), configured);
  }
  if (process.env.VERCEL) {
    return path.join('/tmp', 'uploads');
  }
  return path.resolve(process.cwd(), 'uploads');
}

function resolveInsideUploadDir(filename: string): string | null {
  const baseDir = getMediaUploadDir();
  const safeName = path.basename(filename);
  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

adminMediaRouter.get('/', async (req, res) => {
  try {
    const purpose =
      typeof req.query.purpose === 'string' ? req.query.purpose.trim() : null;
    const projectId =
      typeof req.query.projectId === 'string' ? parseId(req.query.projectId) : null;

    const conditions = [];
    if (purpose) conditions.push(eq(mediaAssets.purpose, purpose));
    if (projectId) conditions.push(eq(mediaAssets.projectId, projectId));

    const assets =
      conditions.length > 0
        ? await db
            .select()
            .from(mediaAssets)
            .where(and(...conditions))
            .orderBy(asc(mediaAssets.order), asc(mediaAssets.id))
        : await db
            .select()
            .from(mediaAssets)
            .orderBy(asc(mediaAssets.order), asc(mediaAssets.id));

    return res.json({media: assets});
  } catch (err) {
    console.error('Admin GET /media failed:', err);
    return res.status(500).json({error: 'Failed to load media assets'});
  }
});

adminMediaRouter.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({error: 'Image file is required'});
  }

  const signature = detectImageSignature(req.file.buffer);
  if (!signature) {
    return res.status(400).json({
      error: 'Unsupported image format. Allowed formats: JPG, PNG, WebP, AVIF.',
    });
  }

  const rawPurpose = typeof req.body?.purpose === 'string' ? req.body.purpose.trim() : 'project_gallery';
  if (!['profile', 'project_main', 'project_gallery'].includes(rawPurpose)) {
    return res.status(400).json({
      error: 'Invalid purpose. Must be profile, project_main, or project_gallery.',
    });
  }

  const projectId =
    typeof req.body?.projectId === 'string' && req.body.projectId.trim()
      ? parseId(req.body.projectId.trim())
      : null;

  if ((rawPurpose === 'project_main' || rawPurpose === 'project_gallery') && !projectId) {
    return res.status(400).json({error: 'projectId is required for project media uploads'});
  }

  const alt = typeof req.body?.alt === 'string' ? req.body.alt.trim().slice(0, 300) : '';
  const caption =
    typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 300) : null;

  try {
    if (projectId) {
      const [targetProject] = await db
        .select({id: projects.id})
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1);
      if (!targetProject) {
        return res.status(404).json({error: 'Target project not found'});
      }
    }

    const uploadDir = getMediaUploadDir();
    await fs.mkdir(uploadDir, {recursive: true});

    const filename = `${rawPurpose}-${crypto.randomUUID()}${signature.extension}`;
    const targetPath = resolveInsideUploadDir(filename);
    if (!targetPath) {
      return res.status(400).json({error: 'Invalid file destination'});
    }

    await fs.writeFile(targetPath, req.file.buffer);
    const url = `/uploads/${filename}`;

    const [asset] = await db
      .insert(mediaAssets)
      .values({
        purpose: rawPurpose,
        projectId,
        filename,
        url,
        alt,
        mimeType: signature.mimeType,
        format: signature.format,
        sizeBytes: req.file.size,
        order: 0,
      })
      .returning();

    if (rawPurpose === 'profile') {
      const [aboutRow] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
      if (aboutRow) {
        await db
          .update(about)
          .set({
            profileImageUrl: url,
            profileImageAlt: alt || aboutRow.profileImageAlt,
            updatedAt: new Date(),
          })
          .where(eq(about.id, aboutRow.id));
      }
    } else if (rawPurpose === 'project_main' && projectId) {
      await db
        .update(projects)
        .set({
          mainImage: url,
          mainImageAlt: alt || undefined,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, projectId));
    } else if (rawPurpose === 'project_gallery' && projectId) {
      const existingGallery = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, projectId));

      await db.insert(projectImages).values({
        projectId,
        url,
        alt,
        caption,
        mimeType: signature.mimeType,
        format: signature.format,
        sizeBytes: req.file.size,
        isMain: false,
        order: existingGallery.length,
      });
    }

    return res.status(201).json({media: asset});
  } catch (err) {
    console.error('Admin POST /media/upload failed:', err);
    return res.status(500).json({error: 'Failed to upload media asset'});
  }
});

adminMediaRouter.put('/:id/replace', upload.single('file'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid media ID'});
  if (!req.file) return res.status(400).json({error: 'Replacement image file is required'});

  const signature = detectImageSignature(req.file.buffer);
  if (!signature) {
    return res.status(400).json({
      error: 'Unsupported image format. Allowed formats: JPG, PNG, WebP, AVIF.',
    });
  }

  try {
    const [existing] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({error: 'Media asset not found'});

    const uploadDir = getMediaUploadDir();
    await fs.mkdir(uploadDir, {recursive: true});

    const newFilename = `${existing.purpose}-${crypto.randomUUID()}${signature.extension}`;
    const newPath = resolveInsideUploadDir(newFilename);
    if (!newPath) return res.status(400).json({error: 'Invalid file destination'});

    await fs.writeFile(newPath, req.file.buffer);
    const newUrl = `/uploads/${newFilename}`;
    const nextAlt =
      typeof req.body?.alt === 'string' && req.body.alt.trim()
        ? req.body.alt.trim().slice(0, 300)
        : existing.alt;

    const [updated] = await db
      .update(mediaAssets)
      .set({
        filename: newFilename,
        url: newUrl,
        alt: nextAlt,
        mimeType: signature.mimeType,
        format: signature.format,
        sizeBytes: req.file.size,
        updatedAt: new Date(),
      })
      .where(eq(mediaAssets.id, id))
      .returning();

    // Update any active references pointing to the replaced URL
    await db
      .update(about)
      .set({profileImageUrl: newUrl, profileImageAlt: nextAlt, updatedAt: new Date()})
      .where(eq(about.profileImageUrl, existing.url));

    await db
      .update(projects)
      .set({mainImage: newUrl, mainImageAlt: nextAlt, updatedAt: new Date()})
      .where(eq(projects.mainImage, existing.url));

    await db
      .update(projectImages)
      .set({
        url: newUrl,
        alt: nextAlt,
        mimeType: signature.mimeType,
        format: signature.format,
        sizeBytes: req.file.size,
        updatedAt: new Date(),
      })
      .where(eq(projectImages.url, existing.url));

    // Remove previous uploaded file safely if inside uploadDir
    const oldPath = resolveInsideUploadDir(existing.filename);
    if (oldPath) {
      await fs.unlink(oldPath).catch(() => undefined);
    }

    return res.json({media: updated});
  } catch (err) {
    console.error('Admin PUT /media/:id/replace failed:', err);
    return res.status(500).json({error: 'Failed to replace media asset'});
  }
});

adminMediaRouter.patch('/reorder', async (req, res) => {
  const parsed = mediaReorderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'orderedIds array is required'});
  }

  try {
    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        const targetId = parsed.data.orderedIds[i];
        if (parsed.data.projectId) {
          await tx
            .update(projectImages)
            .set({order: i, updatedAt: new Date()})
            .where(
              and(
                eq(projectImages.id, targetId),
                eq(projectImages.projectId, parsed.data.projectId),
              ),
            );
        } else {
          await tx
            .update(mediaAssets)
            .set({order: i, updatedAt: new Date()})
            .where(eq(mediaAssets.id, targetId));
        }
      }
    });
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin PATCH /media/reorder failed:', err);
    return res.status(500).json({error: 'Failed to reorder media'});
  }
});

adminMediaRouter.patch('/:id/assign', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid media ID'});

  const target = typeof req.body?.target === 'string' ? req.body.target.trim() : '';
  const projectId =
    typeof req.body?.projectId === 'number' && req.body.projectId > 0
      ? req.body.projectId
      : typeof req.body?.projectId === 'string'
        ? parseId(req.body.projectId)
        : null;

  if (!['profile', 'project_main', 'project_gallery'].includes(target)) {
    return res.status(400).json({error: 'Invalid assignment target'});
  }

  try {
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    if (!asset) return res.status(404).json({error: 'Media asset not found'});

    if (target === 'profile') {
      const [aboutRow] = await db.select().from(about).orderBy(asc(about.id)).limit(1);
      if (!aboutRow) return res.status(404).json({error: 'About profile not found'});
      await db
        .update(about)
        .set({
          profileImageUrl: asset.url,
          profileImageAlt: asset.alt || aboutRow.profileImageAlt,
          updatedAt: new Date(),
        })
        .where(eq(about.id, aboutRow.id));
    } else if (target === 'project_main') {
      if (!projectId) return res.status(400).json({error: 'projectId is required'});
      const [updatedProject] = await db
        .update(projects)
        .set({
          mainImage: asset.url,
          mainImageAlt: asset.alt || undefined,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, projectId))
        .returning({id: projects.id});
      if (!updatedProject) return res.status(404).json({error: 'Target project not found'});
    } else if (target === 'project_gallery') {
      if (!projectId) return res.status(400).json({error: 'projectId is required'});
      const [targetProject] = await db
        .select({id: projects.id})
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1);
      if (!targetProject) return res.status(404).json({error: 'Target project not found'});

      const existingGallery = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, projectId));

      await db.insert(projectImages).values({
        projectId,
        url: asset.url,
        alt: asset.alt,
        mimeType: asset.mimeType,
        format: asset.format,
        sizeBytes: asset.sizeBytes,
        isMain: false,
        order: existingGallery.length,
      });
    }

    return res.json({ok: true, url: asset.url});
  } catch (err) {
    console.error('Admin PATCH /media/:id/assign failed:', err);
    return res.status(500).json({error: 'Failed to assign media asset'});
  }
});

adminMediaRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({error: 'Invalid media ID'});

  try {
    const [existing] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({error: 'Media asset not found'});

    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
    await db.delete(projectImages).where(eq(projectImages.url, existing.url));

    await db
      .update(about)
      .set({profileImageUrl: null, updatedAt: new Date()})
      .where(eq(about.profileImageUrl, existing.url));

    await db
      .update(projects)
      .set({mainImage: null, updatedAt: new Date()})
      .where(eq(projects.mainImage, existing.url));

    const filePath = resolveInsideUploadDir(existing.filename);
    if (filePath) {
      await fs.unlink(filePath).catch(() => undefined);
    }

    return res.json({ok: true, id: existing.id});
  } catch (err) {
    console.error('Admin DELETE /media/:id failed:', err);
    return res.status(500).json({error: 'Failed to delete media asset'});
  }
});
