# Threat model: Report Qur'an Learning
<!-- threat-model-format: 1 -->

## System
Report Qur'an Learning is a static HTML + Vanilla JS web application (PWA) backed by Supabase (PostgREST + Supabase Auth) and one Vercel serverless function (`api/admin-reset-password.js`). It is deployed on Vercel over HTTPS (assumed) and used by school administrators, teachers (guru), students, and visitors to record and report Al-Qur'an reading and memorization progress. `migrate-auth.js` and `supabase/migration_auth.sql` are one-time operator migration tooling and do not ship as runtime endpoints.

## Principals
- P1 Unauthenticated visitor / internet user: any party on the public internet (assumed). Controls: HTTP requests to static assets and `/api/admin-reset-password`, login form fields, URLs, and anonymous Supabase `anon` key queries. Trusted for: nothing.
- P2 Student (`student` role): authenticated via NIS/name + password against `public.students` without a Supabase Auth JWT. Controls: own password update input and optional self-promote action (when enabled). Trusted for: viewing own profile/reports only.
- P3 Teacher (`guru` role): authenticated via Supabase Auth (`signInWithPassword` or WebAuthn biometric credential unlock). Controls: student records, reading/memorization reports, halaqoh views, raport scores, and own profile/password. Trusted for: managing assigned student learning records.
- P4 Administrator (`admin` role): authenticated via Supabase Auth with `role === 'admin'` in `public.users`. Controls: all teacher capabilities plus user/teacher management, system settings, and `/api/admin-reset-password`. Trusted for: full school curriculum and user administration.

## Assets
- A1 Supabase `service_role` key & Admin privileges: full bypass of Supabase RLS and arbitrary user password reset.
- A2 Teacher/Admin Supabase Auth sessions & local encrypted biometric credentials (`ql_biometric_creds_v1`): impersonation of staff roles and write access to database tables.
- A3 Student PII, grades, and learning/raport records (`students`, `reports`, `settings`): unauthorized modification, deletion, or cross-student disclosure.
- A4 User credentials (`users.password`, `students.password`, WebCrypto `keyJwk`): credential theft or unauthorized account takeover.

## Wanted
- W1 Unauthenticated or non-admin privilege escalation on `/api/admin-reset-password` or Supabase write paths (assumed). Where: S1, S2. Why: allows arbitrary password reset or unauthorized database writes.
- W2 Authentication bypass, role spoofing, or cross-student data access in login/session handling (assumed). Where: S2, S3. Why: lets P1 or P2 access staff privileges or other students' data.
- W3 Stored or reflected Cross-Site Scripting (XSS) in rendered student names, notes, raport fields, or imported Excel/CSV data (assumed). Where: S4, S5. Why: executes attacker script in staff or student browsers.
- W4 Secret leakage (`SUPABASE_SERVICE_ROLE_KEY`, credentials) or insecure client-side biometric/credential storage (assumed). Where: S1, S2, S6. Why: exposes privileged keys or stored passwords.

## Not wanted
(Empty for first draft; owners should record closed/non-actionable findings here.)

## Validation
- V1 A finding must name the untrusted principal, the input or request they control, the exact file and symbol path to the sink, and the boundary crossed.
- V2 Findings are verified by source inspection (unit review / diff review do not execute target code); deployed Supabase RLS state and Vercel environment variables are reported as needing owner validation if not visible in source.

## Surfaces
### S1 Vercel Serverless Admin API
- paths: `api/*.js`
- reached by: P1, P3, P4
- input: `POST` JSON body (`targetUserId`, `targetAuthUserId`, `email`, `newPassword`) and `Authorization: Bearer <token>` header.
- invariants:
  - I1 Only HTTP `POST` is accepted. Enforced: `api/admin-reset-password.js` `handler`.
  - I2 Caller JWT is verified against `/auth/v1/user` and `public.users.role` must equal `'admin'` before calling `/auth/v1/admin/users`. Enforced: `api/admin-reset-password.js` `handler`.
  - I3 New password length must be at least 6 characters. Enforced: `api/admin-reset-password.js` `handler`.
- sinks: `PUT /auth/v1/admin/users/:id` password update, `PATCH /rest/v1/users` `user_id` linking.

### S2 Authentication, Session & Biometric Storage
- paths: `js/app.js`, `js/navigation.js`, `js/config.js`, `js/db.js`, `js/utils/biometric.js`
- reached by: P1, P2, P3, P4
- input: login username/email/NIS, password, `localStorage` session (`ikasi_session_v2`, `ql_biometric_creds_v1`), WebAuthn assertion.
- invariants:
  - I4 Student/staff login input strips `"` and `\` before PostgREST `.or(...)` filter interpolation. Enforced: `js/app.js` `handleLogin`, `resolveUserProfileFromAuth`, `signInWithSupabaseAuth`.
  - I5 Student mode (`currentUser.role === 'student'`) loads only the student's own row and reports (`eq('id', currentUser.id)` / `eq('student_id', currentUser.id)`). Enforced: `js/db.js` `fetchAll`.
  - I6 `validateAndLoadSession` re-fetches `role` from `public.users` or `public.students` when checking `ikasi_session_v2`. Enforced: `js/navigation.js` `validateAndLoadSession`.
  - I7 Biometric activation requires `window.isSecureContext` and verifies current password via `signInWithPassword` before `navigator.credentials.create`. Enforced: `js/utils/biometric.js` `getSupportDetail`, `js/navigation.js` `enrollBiometricFromModal`.
- sinks: `supabaseClient.auth.*`, `supabaseClient.from(...).select/insert/update/delete`, `localStorage`, `crypto.subtle`.

### S3 Database RLS & Build Configuration
- paths: `supabase/*.sql`, `vercel.json`, `build.sh`, `index.html`
- reached by: P1, P2, P3, P4
- input: HTTP requests, PostgREST queries with `anon` or `authenticated` JWT.
- invariants:
  - I8 Write operations (`INSERT`, `UPDATE`, `DELETE`) on `users`, `students`, `reports`, and `settings` require `authenticated` role in RLS. Enforced: `supabase/migration_auth.sql`.
  - I9 Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) are set on all routes. Enforced: `vercel.json`.
- sinks: PostgREST table mutations, `build.sh` writing `js/supabase-config.js`.

### S4 UI Rendering, Reports & Raport Printing
- paths: `js/state.js`, `js/ui/*.js`
- reached by: P2, P3, P4
- input: user-supplied student/teacher names, report notes, halaqoh names, raport fields, search queries.
- invariants:
  - I10 Admin-only pages (`settings`, `user-management`, `guru-account`) redirect to `dashboard` if `currentUser.role !== 'admin'`. Enforced: `js/app.js` `renderPage`.
  - I11 `escapeHtml` is available and used on rendered user-controlled strings in HTML templates. Enforced: `js/config.js` `escapeHtml`.
- sinks: `innerHTML` DOM assignments, `window.open().document.write()` in `statistics.js` and `raport.js`, `XLSX.writeFile()`.

### S5 Client-Side Student Import
- paths: `js/ui/import-students.js`
- reached by: P3, P4
- input: uploaded `.csv`, `.xlsx`, `.xls` files parsed in-browser via SheetJS / `parseCSV`.
- invariants:
  - I12 Uploaded file extension is restricted to `.csv`, `.xlsx`, `.xls`. Enforced: `js/ui/import-students.js` `handleImportFile`.
- sinks: `XLSX.read()`, `window.dataSdk.create()`, preview table `innerHTML`.

### S6 Operator Migration Tooling (Non-Shipping)
- paths: `migrate-auth.js`
- reached by: P4 (operator CLI only)
- input: `.env` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`), `public.users` rows.
- invariants:
  - I13 Requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from environment before executing. Enforced: `migrate-auth.js` `main`.
- sinks: `POST /auth/v1/admin/users`, `PATCH /rest/v1/users`.

## Global invariants
- G1 Client-side runtime uses only `SUPABASE_ANON_KEY`; `SUPABASE_SERVICE_ROLE_KEY` is never embedded in frontend files. Enforced: `build.sh`, `api/admin-reset-password.js`.
- G2 Passwords stored in `public.students` or legacy `public.users` are hashed with salted SHA-256 before persistence when using `hashPassword`. Enforced: `js/config.js` `hashPassword`, `js/db.js` `create`/`update`.
