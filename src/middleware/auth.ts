import {and, eq, gt} from 'drizzle-orm';
import type {NextFunction, Request, Response} from 'express';
import {db, isDatabaseConfigured} from '../db/index.ts';
import {adminSessions, adminUsers} from '../db/schema.ts';
import {adminAuth} from '../lib/firebase-admin.ts';
import {
  hashSessionToken,
  isSameOriginRequest,
  safeTimingEqual,
} from '../lib/security.ts';

export const SESSION_COOKIE_NAME = 'khaled_admin_session';

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  name: string;
  role: string;
  uid: string | null;
}

export interface AdminRequest extends Request {
  adminUser?: AuthenticatedAdmin;
  sessionId?: number;
  csrfToken?: string;
}

export function getCookieOptions(req: Request, maxAgeMs: number) {
  const isSecure =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: (isSecure ? 'none' : 'lax') as 'none' | 'lax',
    ...(isSecure ? {partitioned: true} : {}),
    path: '/',
    maxAge: maxAgeMs,
  };
}

export async function resolveAdminFromRequest(req: AdminRequest): Promise<{
  admin: AuthenticatedAdmin;
  sessionId?: number;
  csrfToken?: string;
  authMethod: 'cookie' | 'bearer';
} | null> {
  if (!isDatabaseConfigured()) return null;

  // 1. Check HTTP-only server-verified session cookie
  const rawSessionToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof rawSessionToken === 'string' && rawSessionToken.length >= 20) {
    const tokenHash = hashSessionToken(rawSessionToken);
    const now = new Date();

    const rows = await db
      .select({
        sessionId: adminSessions.id,
        csrfToken: adminSessions.csrfToken,
        userId: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        uid: adminUsers.uid,
        isActive: adminUsers.isActive,
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
      .where(
        and(
          eq(adminSessions.tokenHash, tokenHash),
          gt(adminSessions.expiresAt, now),
          eq(adminUsers.isActive, true),
        ),
      )
      .limit(1);

    const row = rows[0];
    if (row) {
      return {
        admin: {
          id: row.userId,
          email: row.email,
          name: row.name,
          role: row.role,
          uid: row.uid,
        },
        sessionId: row.sessionId,
        csrfToken: row.csrfToken,
        authMethod: 'cookie',
      };
    }
  }

  // 2. Fallback: Verify Firebase ID Token via Bearer header if provided
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ') && adminAuth) {
    const idToken = authHeader.slice('Bearer '.length).trim();
    if (idToken) {
      try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        if (decoded.email) {
          const [user] = await db
            .select()
            .from(adminUsers)
            .where(
              and(
                eq(adminUsers.email, decoded.email.toLowerCase()),
                eq(adminUsers.isActive, true),
              ),
            )
            .limit(1);

          if (user) {
            return {
              admin: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                uid: user.uid,
              },
              authMethod: 'bearer',
            };
          }
        }
      } catch {
        return null;
      }
    }
  }

  return null;
}

export async function requireAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: 'Database is not configured. Set SQL_HOST, SQL_DB_NAME, SQL_USER, and SQL_PASSWORD.',
    });
  }

  try {
    const resolved = await resolveAdminFromRequest(req);
    if (!resolved) {
      return res.status(401).json({error: 'Unauthorized: Valid admin session required'});
    }

    // CSRF and Origin protection for cookie-authenticated mutating requests
    const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
    if (resolved.authMethod === 'cookie' && isMutating) {
      if (!isSameOriginRequest(req)) {
        return res.status(403).json({error: 'Forbidden: Cross-origin request blocked'});
      }

      const headerCsrf = req.headers['x-csrf-token'];
      const suppliedCsrf = Array.isArray(headerCsrf) ? headerCsrf[0] : headerCsrf;
      if (
        !resolved.csrfToken ||
        typeof suppliedCsrf !== 'string' ||
        !safeTimingEqual(suppliedCsrf, resolved.csrfToken)
      ) {
        return res.status(403).json({error: 'Forbidden: Invalid or missing CSRF token'});
      }
    }

    req.adminUser = resolved.admin;
    req.sessionId = resolved.sessionId;
    req.csrfToken = resolved.csrfToken;
    return next();
  } catch (err) {
    console.error('Admin auth verification error:', err);
    return res.status(500).json({error: 'Authentication verification failed'});
  }
}
