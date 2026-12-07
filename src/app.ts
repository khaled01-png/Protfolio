import fs from 'node:fs';
import cookieParser from 'cookie-parser';
import express from 'express';
import {adminAuthRouter} from './routes/adminAuth.ts';
import {adminContentRouter} from './routes/adminContent.ts';
import {adminMediaRouter, getMediaUploadDir} from './routes/adminMedia.ts';
import {publicRouter} from './routes/public.ts';

export function createApiApp() {
  const app = express();

  // Trust reverse proxy headers (Cloud Run / Vercel / AI Studio iframe proxy) for req.secure
  app.set('trust proxy', 1);

  app.use(express.json({limit: '1mb'}));
  app.use(cookieParser());

  // Static serving for uploaded portfolio media (JPG, PNG, WebP, AVIF)
  const uploadDir = getMediaUploadDir();
  try {
    fs.mkdirSync(uploadDir, {recursive: true});
    app.use(
      '/uploads',
      express.static(uploadDir, {
        fallthrough: false,
        setHeaders: (res) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      }),
    );
  } catch (err) {
    console.warn('Uploads directory unavailable:', err);
  }

  // Public & Admin API routes
  app.use('/api', publicRouter);
  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/admin/auth', adminAuthRouter);
  app.use('/api/admin/media', adminMediaRouter);
  app.use('/api/admin', adminContentRouter);

  // Ensure unknown /api/* endpoints return JSON 404 rather than HTML SPA fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API route not found'});
  });

  // Global error handler (including multer upload errors)
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as {status: unknown}).status === 'number'
          ? (err as {status: number}).status
          : 500;
      const message =
        err instanceof Error && status < 500 ? err.message : 'Internal server error';
      if (status >= 500) {
        console.error('Unhandled server error:', err);
      }
      res.status(status).json({error: message});
    },
  );

  return app;
}
