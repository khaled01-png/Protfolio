import {count, eq, lt} from 'drizzle-orm';
import {Router, type Request} from 'express';
import {db, isDatabaseConfigured} from '../db/index.ts';
import {adminSessions, adminUsers} from '../db/schema.ts';
import {adminAuth} from '../lib/firebase-admin.ts';
import {
  generateOpaqueToken,
  hashPassword,
  hashSessionToken,
  isSameOriginRequest,
  verifyPassword,
} from '../lib/security.ts';
import {
  adminLoginSchema,
  adminSetupSchema,
  firebaseLoginSchema,
} from '../lib/validation.ts';
import {
  getCookieOptions,
  requireAdmin,
  resolveAdminFromRequest,
  SESSION_COOKIE_NAME,
  type AdminRequest,
} from '../middleware/auth.ts';

export const adminAuthRouter = Router();

const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;
const AUTH_RATE_MAX_FAILURES = 10;
const authFailureBuckets = new Map<string, number[]>();

function getRateLimitKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const firstIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0]
      : '';
  return (firstIp?.trim() || req.ip || 'unknown').slice(0, 120);
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (authFailureBuckets.get(key) ?? []).filter(
    (ts) => now - ts < AUTH_RATE_WINDOW_MS,
  );
  if (timestamps.length === 0) {
    authFailureBuckets.delete(key);
    return false;
  }
  authFailureBuckets.set(key, timestamps);
  return timestamps.length >= AUTH_RATE_MAX_FAILURES;
}

function recordAuthAttemptFailure(key: string): void {
  const now = Date.now();
  const timestamps = (authFailureBuckets.get(key) ?? []).filter(
    (ts) => now - ts < AUTH_RATE_WINDOW_MS,
  );
  timestamps.push(now);
  authFailureBuckets.set(key, timestamps);
}

function clearAuthFailures(key: string): void {
  authFailureBuckets.delete(key);
}

function getSessionTtlMs(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS || '168');
  const clampedHours = Number.isFinite(hours) && hours > 0 ? Math.min(hours, 720) : 168;
  return clampedHours * 60 * 60 * 1000;
}

async function createSessionForAdmin(req: Request, adminUserId: number) {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashSessionToken(rawToken);
  const csrfToken = generateOpaqueToken(24);
  const ttlMs = getSessionTtlMs();
  const expiresAt = new Date(Date.now() + ttlMs);

  // Clean up expired sessions opportunistically
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));

  await db.insert(adminSessions).values({
    tokenHash,
    adminUserId,
    csrfToken,
    expiresAt,
    userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'].slice(0, 300) : null,
    ipAddress: req.ip || null,
  });

  await db
    .update(adminUsers)
    .set({lastLoginAt: new Date(), updatedAt: new Date()})
    .where(eq(adminUsers.id, adminUserId));

  return {rawToken, csrfToken, expiresAt, ttlMs};
}

adminAuthRouter.get('/status', async (req: AdminRequest, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: 'Database is not configured',
      setupRequired: false,
      authenticated: false,
      admin: null,
    });
  }

  try {
    const [{value: adminCount}] = await db.select({value: count()}).from(adminUsers);
    const hasEnvCredentials = Boolean(
      process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH,
    );
    const resolved = await resolveAdminFromRequest(req);

    return res.json({
      setupRequired: adminCount === 0 && !hasEnvCredentials,
      authenticated: Boolean(resolved),
      admin: resolved?.admin ?? null,
      csrfToken: resolved?.csrfToken ?? null,
    });
  } catch (err) {
    console.error('Auth status check failed:', err);
    return res.status(500).json({error: 'Failed to inspect auth status'});
  }
});

adminAuthRouter.post('/setup', async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({error: 'Database is not configured'});
  }
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({error: 'Cross-origin request blocked'});
  }

  const rateKey = `setup:${getRateLimitKey(req)}`;
  if (isRateLimited(rateKey)) {
    return res.status(429).json({
      error: 'Too many setup attempts. Please wait 15 minutes and try again.',
    });
  }

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH) {
    return res.status(403).json({
      error: 'Admin setup is locked because environment credentials are configured.',
    });
  }

  const parsed = adminSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid setup payload',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const [{value: existingCount}] = await db.select({value: count()}).from(adminUsers);
    if (existingCount > 0) {
      recordAuthAttemptFailure(rateKey);
      return res.status(409).json({
        error: 'Initial admin account has already been claimed.',
      });
    }

    const passwordHash = hashPassword(parsed.data.password);
    const [created] = await db
      .insert(adminUsers)
      .values({
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        passwordHash,
        role: 'admin',
        isActive: true,
      })
      .returning({
        id: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        uid: adminUsers.uid,
      });

    const session = await createSessionForAdmin(req, created.id);
    res.cookie(SESSION_COOKIE_NAME, session.rawToken, getCookieOptions(req, session.ttlMs));

    return res.status(201).json({
      admin: created,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (err) {
    console.error('Admin setup failed:', err);
    return res.status(500).json({error: 'Failed to initialize admin account'});
  }
});

adminAuthRouter.post('/login', async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({error: 'Database is not configured'});
  }
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({error: 'Cross-origin request blocked'});
  }

  const rateKey = `login:${getRateLimitKey(req)}`;
  if (isRateLimited(rateKey)) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
    });
  }

  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'Email and password are required'});
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  try {
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

    let adminRow:
      | {
          id: number;
          email: string;
          name: string;
          role: string;
          uid: string | null;
          passwordHash: string | null;
          isActive: boolean;
        }
      | undefined;

    if (envEmail && envPasswordHash && email === envEmail) {
      if (!verifyPassword(password, envPasswordHash)) {
        recordAuthAttemptFailure(rateKey);
        return res.status(401).json({error: 'Invalid credentials'});
      }

      const [upserted] = await db
        .insert(adminUsers)
        .values({
          email: envEmail,
          name: 'Khaled Md Rabbi',
          passwordHash: envPasswordHash,
          role: 'admin',
          isActive: true,
        })
        .onConflictDoUpdate({
          target: adminUsers.email,
          set: {passwordHash: envPasswordHash, updatedAt: new Date()},
        })
        .returning();
      adminRow = upserted;
    } else {
      const [found] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);

      if (!found || !found.isActive || !found.passwordHash) {
        recordAuthAttemptFailure(rateKey);
        return res.status(401).json({error: 'Invalid credentials'});
      }

      if (!verifyPassword(password, found.passwordHash)) {
        recordAuthAttemptFailure(rateKey);
        return res.status(401).json({error: 'Invalid credentials'});
      }
      adminRow = found;
    }

    clearAuthFailures(rateKey);
    const session = await createSessionForAdmin(req, adminRow.id);
    res.cookie(SESSION_COOKIE_NAME, session.rawToken, getCookieOptions(req, session.ttlMs));

    return res.json({
      admin: {
        id: adminRow.id,
        email: adminRow.email,
        name: adminRow.name,
        role: adminRow.role,
        uid: adminRow.uid,
      },
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (err) {
    console.error('Admin login failed:', err);
    return res.status(500).json({error: 'Login failed'});
  }
});

adminAuthRouter.post('/firebase', async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({error: 'Database is not configured'});
  }
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({error: 'Cross-origin request blocked'});
  }
  const rateKey = `firebase:${getRateLimitKey(req)}`;
  if (isRateLimited(rateKey)) {
    return res.status(429).json({
      error: 'Too many authentication attempts. Please wait 15 minutes and try again.',
    });
  }
  if (!adminAuth) {
    return res.status(503).json({error: 'Firebase authentication is not configured'});
  }

  const parsed = firebaseLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({error: 'Firebase ID token is required'});
  }

  try {
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken);
    if (!decoded.email || decoded.email_verified === false) {
      return res.status(403).json({error: 'Verified email is required'});
    }

    const email = decoded.email.toLowerCase();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const [{value: existingCount}] = await db.select({value: count()}).from(adminUsers);

    const [existing] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (!existing) {
      const canClaim =
        (envEmail && email === envEmail) || (!envEmail && existingCount === 0);
      if (!canClaim) {
        return res.status(403).json({error: 'Account is not authorized for admin access'});
      }
    } else if (!existing.isActive) {
      return res.status(403).json({error: 'Admin account is disabled'});
    }

    const [adminRow] = await db
      .insert(adminUsers)
      .values({
        uid: decoded.uid,
        email,
        name: decoded.name || 'Khaled Md Rabbi',
        role: 'admin',
        isActive: true,
      })
      .onConflictDoUpdate({
        target: adminUsers.email,
        set: {
          uid: decoded.uid,
          updatedAt: new Date(),
        },
      })
      .returning();

    const session = await createSessionForAdmin(req, adminRow.id);
    res.cookie(SESSION_COOKIE_NAME, session.rawToken, getCookieOptions(req, session.ttlMs));

    return res.json({
      admin: {
        id: adminRow.id,
        email: adminRow.email,
        name: adminRow.name,
        role: adminRow.role,
        uid: adminRow.uid,
      },
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (err) {
    recordAuthAttemptFailure(rateKey);
    console.error('Firebase admin auth failed:', err);
    return res.status(401).json({error: 'Invalid Firebase authentication token'});
  }
});

adminAuthRouter.post('/logout', requireAdmin, async (req: AdminRequest, res) => {
  try {
    if (req.sessionId) {
      await db.delete(adminSessions).where(eq(adminSessions.id, req.sessionId));
    }
    res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions(req, 0));
    return res.json({ok: true});
  } catch (err) {
    console.error('Admin logout failed:', err);
    return res.status(500).json({error: 'Logout failed'});
  }
});

adminAuthRouter.get('/me', requireAdmin, (req: AdminRequest, res) => {
  return res.json({
    admin: req.adminUser,
    csrfToken: req.csrfToken ?? null,
  });
});
