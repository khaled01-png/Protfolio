import fs from 'node:fs';
import path from 'node:path';
import {getApps, initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string | undefined {
  if (process.env.FIREBASE_PROJECT_ID?.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  if (process.env.VITE_FIREBASE_PROJECT_ID?.trim()) {
    return process.env.VITE_FIREBASE_PROJECT_ID.trim();
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, 'utf8');
      const parsed = JSON.parse(raw) as {projectId?: string};
      return parsed.projectId;
    }
  } catch {
    // Ignore missing/unreadable config file
  }
  return undefined;
}

const projectId = resolveFirebaseProjectId();

if (!getApps().length && projectId) {
  initializeApp({
    projectId,
  });
}

export const adminAuth = getApps().length ? getAuth() : null;
