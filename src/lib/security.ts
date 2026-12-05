import crypto from 'node:crypto';
import type {Request} from 'express';

const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : RUNTIME_SESSION_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function hashSessionToken(token: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(token)
    .digest('hex');
}

export function safeTimingEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function isSameOriginRequest(req: Request): boolean {
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers.host;

  const origin = req.headers.origin;
  if (origin) {
    if (!host) return false;
    try {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.host === host;
    } catch {
      return false;
    }
  }

  const referer = req.headers.referer;
  if (referer) {
    if (!host) return false;
    try {
      const parsedReferer = new URL(referer);
      return parsedReferer.host === host;
    } catch {
      return false;
    }
  }

  return true; // Non-browser / direct API clients without Origin or Referer
}

export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export type SupportedImageFormat = 'jpg' | 'png' | 'webp' | 'avif';

export interface DetectedImageSignature {
  format: SupportedImageFormat;
  mimeType: string;
  extension: string;
}

/**
 * Inspects file magic bytes to verify genuine JPG, PNG, WebP, or AVIF image data
 * rather than trusting client-supplied filename extensions or Content-Type headers.
 */
export function detectImageSignature(buffer: Buffer): DetectedImageSignature | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return {format: 'jpg', mimeType: 'image/jpeg', extension: '.jpg'};
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return {format: 'png', mimeType: 'image/png', extension: '.png'};
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return {format: 'webp', mimeType: 'image/webp', extension: '.webp'};
  }

  // AVIF: ISO Base Media File Format ftyp box with 'avif' or 'avis' brand
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brandWindow = buffer.subarray(8, Math.min(buffer.length, 32)).toString('ascii');
    if (brandWindow.includes('avif') || brandWindow.includes('avis')) {
      return {format: 'avif', mimeType: 'image/avif', extension: '.avif'};
    }
  }

  return null;
}
