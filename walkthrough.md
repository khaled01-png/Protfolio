# Security Summary

This review covered the full portfolio web application and Admin CMS backend, verifying authentication, session management, CSRF protection, upload handling, input validation, and public/private API separation.

### Resolved Safeguards
- **URL Validation & Safe Link Rendering**: Blocked protocol-relative URLs (`//...`) and non-HTTP(S) schemes across schema validation, server-side sanitization, gallery additions, and dynamic client-side external links.
- **Scoped Gallery Resource Ownership**: Scoped gallery image deletions to match both the target project ID and gallery image ID so mismatched project IDs cannot delete another project's media record.
- **Existence Checks Before Media Writes**: Verified target project existence before writing uploaded image files to disk or assigning media assets to project main/gallery slots.
- **Authentication Brute-Force Protection**: Added sliding-window IP rate limiting across `/api/admin/auth/setup`, `/api/admin/auth/login`, and `/api/admin/auth/firebase`, clearing failure counters on valid login.
- **Origin & Referer Verification**: Strengthened same-origin validation on authentication and cookie-authenticated mutating routes by checking `Origin` with a `Referer` fallback against the request host.
- **Private Admin Cache Control**: Enforced `Cache-Control: no-store` on all `/api/admin/*` responses so authenticated CMS data and CSRF tokens are never cached.

### Verified Baseline Protections
- **Password & Session Security**: Admin passwords use per-user salted `scrypt` hashing (`crypto.timingSafeEqual` verification). Sessions store HMAC-SHA256 hashed tokens in PostgreSQL and issue `HttpOnly`, `SameSite` cookies.
- **Server-Side Authorization & CSRF**: All `/api/admin/*` endpoints enforce server-side session verification plus constant-time `X-CSRF-Token` validation on cookie-authenticated mutations.
- **Upload Verification**: Media uploads validate real image magic bytes (`JPG`, `PNG`, `WebP`, `AVIF`) via `detectImageSignature` and enforce filename/directory containment under `uploads/`.
- **Public Visibility Isolation**: Unpublished draft projects and unpublished About/Experience/Skill entries remain strictly excluded from all `/api/*` public endpoints.
- **Dependency Audit Status**: `bun audit` reports 3 transitive advisories inside upstream SDK/build packages (`@grpc/grpc-js` under `firebase`/`firebase-admin` and `esbuild` under dev/build tooling `vite`/`tsx`/`drizzle-kit`). None expose runtime secrets or directly impact the Express API surface; client Firebase Auth is also dynamically imported only when Google sign-in is clicked.

---

## PoC Verification

All checks were executed live against the running server (`http://127.0.0.1:3000`) after applying the fixes:

1. **Unauthenticated Access & Cache Headers**:
   - `GET /api/admin/projects` without session cookie returned `401 Unauthorized` with `Cache-Control: no-store`.
   - `POST /api/admin/auth/login` with cross-origin `Origin: https://evil.example` returned `403 Forbidden`.
2. **HttpOnly Session Cookie & CSRF Enforcement**:
   - `POST /api/admin/auth/setup` returned `201` with `Set-Cookie: khaled_admin_session=...; HttpOnly`.
   - `POST /api/admin/projects` with a valid session cookie and no `X-CSRF-Token` header returned `403 Forbidden`.
3. **Protocol-Relative URL Rejection**:
   - `POST /api/admin/projects` with `liveUrl: "//evil.example/redirect"` returned `400 Bad Request`.
   - `POST /api/admin/projects/:id/gallery` with `url: "//evil.example/img.png"` returned `400 Bad Request`.
4. **Cross-Project Gallery Ownership & Missing Target Checks**:
   - `DELETE /api/admin/projects/:otherProjectId/gallery/:imageId` returned `404 Not Found` and left the original project's gallery image intact.
   - `POST /api/admin/projects/999999/gallery` and `POST /api/admin/media/upload` targeting `projectId=999999` returned `404 Not Found`.
5. **Upload Magic-Byte Validation**:
   - `POST /api/admin/media/upload` with an SVG/script payload renamed to `.png` returned `400 Bad Request`.
6. **Draft Isolation & Publish Sync**:
   - Creating a project with `published: false` kept it hidden from `GET /api/projects` and returned `404` on `GET /api/projects/:slug`.
   - Toggling `published: true` via `PATCH /api/admin/projects/:id/publish` surfaced it on both `GET /api/projects` and `GET /api/projects/:slug` (`200`).
7. **Rate Limiting & Logout Invalidation**:
   - Sending 10 failed login attempts returned `401`; the 11th attempt returned `429 Too Many Requests`.
   - `POST /api/admin/auth/logout` invalidated the session in PostgreSQL, causing subsequent `GET /api/admin/dashboard` requests with the prior cookie to return `401`.
