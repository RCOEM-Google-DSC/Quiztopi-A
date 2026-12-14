# Google Sign-In — Setup Guide

The code side of Google Sign-In is **fully wired** (buttons on the login/signup
screens, `googleSignInAction`, `/auth/callback` exchange route with safe-redirect
handling, local Supabase config block). What remains is **OAuth credential
setup** — it needs a Google account and ~10 minutes of console clicks.

| Piece | Where | Status |
|---|---|---|
| Sign-in buttons + action | `src/components/auth/*`, `(auth)/actions.ts` | done (frontend) |
| Callback exchange (`/auth/callback`) | `src/app/auth/callback/route.ts` | done |
| Local Supabase config | `supabase/config.toml` → `[auth.external.google]` | done (disabled by default) |
| Google OAuth client + consent screen | Google Cloud console | **you do this** |
| Hosted Supabase provider config | Supabase dashboard | **you do this (prod)** |

---

## 1. Google Cloud console (do once, with any Google account)

1. Go to <https://console.cloud.google.com/> → create a project (e.g. `quiztopi-oauth`).
2. **APIs & Services → OAuth consent screen** → User type **External** → fill app
   name + your email → Save. (Scopes: leave defaults. Test users: add your own
   Gmail while the app is in "Testing".)
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** →
   Application type **Web application**.
4. **Authorized redirect URIs** — add exactly these:

   ```
   http://127.0.0.1:54321/auth/v1/callback
   http://localhost:54321/auth/v1/callback
   https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback
   ```

   > The first two are the **local Supabase** auth endpoint (needed for laptop
   > testing). The third is the **hosted Supabase** auth endpoint (production).
   > Google redirects to *Supabase*, which then redirects back to the app.
5. Create → copy the **Client ID** and **Client Secret**.

## 2. Production (hosted Supabase dashboard)

1. <https://supabase.com/dashboard> → your project → **Authentication → Providers → Google** → Enable.
2. Paste the **Client ID** and **Client Secret** → Save.
3. **Authentication → URL Configuration**:
   - **Site URL**: your production app URL (e.g. `https://quiztopi.example.com`)
   - **Redirect URLs**: add
     `https://YOUR-APP-DOMAIN/auth/callback` and
     `http://localhost:3000/auth/callback` (for local frontend against prod).

## 3. Local development (laptop)

In `supabase/config.toml`, the `[auth.external.google]` block is ready but
disabled so `npx supabase start` works for everyone without credentials.

**One-time setup:**

1. Set the credentials (PowerShell):
   ```powershell
   $env:SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID = "YOUR-CLIENT-ID.apps.googleusercontent.com"
   $env:SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET   = "YOUR-CLIENT-SECRET"
   ```
2. In `supabase/config.toml` → `[auth.external.google]`, change `enabled = false`
   to `enabled = true`.
3. Restart the local stack:
   ```powershell
   npx supabase stop
   npx supabase start
   ```
4. Open <http://localhost:3000> → **Continue with Google**.

> ⚠️ `skip_nonce_check = true` is set for the Google block — this is required for
> local sign-in with Google (Supabase's own config template documents this), and
> `config.toml` only affects the local stack. Hosted settings live in the dashboard.

## 4. Test checklist

- [ ] Sign **in** with Google → lands on `/` logged in.
- [ ] Sign **up** with Google → profile row is created (check Studio → `profiles`).
- [ ] While logged out, visit `/quizzes/<id>` → forced to login → after Google sign-in you return to the quiz (`?next=` handling).
- [ ] Navbar shows your display name.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `provider is not enabled` | `[auth.external.google] enabled = false` or provider off in dashboard | Section 3 step 2 / Section 2 step 1 |
| `invalid_client` at Google | Wrong Client ID/Secret, or redirect URI missing | Redo Section 1 steps 4–5 |
| `redirect_uri_mismatch` at Google | Google doesn't know the Supabase callback | Add the exact URI from Section 1 step 4 |
| Redirected but shows 400/invalid redirect in app | App URL missing from Supabase allow-list | Section 2 step 3 (hosted) — local is pre-configured |
| Works locally, not in prod | Hosted provider not configured | Section 2 |

## Security notes

- **Never commit the Client Secret.** Locally it lives in env vars; in prod it
  lives only in the Supabase dashboard. (The config block reads
  `env(SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET)` — the secret itself stays out of git.)
- While the Google consent screen is in **"Testing"**, only listed test users can
  sign in. Publish the app (or keep the test-user list current) as needed.
