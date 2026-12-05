import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import {adminAuthRouter} from './src/routes/adminAuth.ts';
import {adminContentRouter} from './src/routes/adminContent.ts';
import {adminMediaRouter, getMediaUploadDir} from './src/routes/adminMedia.ts';
import {publicRouter} from './src/routes/public.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust reverse proxy headers (Cloud Run / AI Studio iframe proxy) for req.secure
app.set('trust proxy', 1);

app.use(express.json({limit: '1mb'}));
app.use(cookieParser());

// Static serving for uploaded portfolio media (JPG, PNG, WebP, AVIF)
const uploadDir = getMediaUploadDir();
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

async function startServer() {
  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
