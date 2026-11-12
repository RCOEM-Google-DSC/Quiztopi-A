# Quiztopi

A real-time quiz application built with Next.js and Supabase.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend & Server | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Backend Services | Supabase (Auth, PostgreSQL, Realtime) |
| Testing | Vitest |
| Containers | Docker (`output: "standalone"`) |
| Registries | Docker Hub & GitHub Container Registry (GHCR) |
| CI/CD | GitHub Actions |
| Hosting | AWS EC2 behind an Application Load Balancer |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https:&#47;&#47;supabase.com) project

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd Quiztopi-A
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment template and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

4. Run tests:
   ```bash
   npm test
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open `http:&#47;&#47;localhost:3000` in your browser.

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (bypasses RLS) |
| `DEMO_EMAIL` | Optional server-only email for instant demo login |
| `DEMO_PASSWORD` | Optional server-only password for instant demo login |

## Authentication Architecture ("The Member Card")

The `/login` and `/signup` routes present "The Member Card": a dark physical card interaction model matching QuizCraft's editorial landing aesthetic (`#0a0a0a` background, `#18181b` card body, tight-tracked headline, `#4FB3D4` accents, and custom dot cursor).

### Server Actions & Zod Validation

Authentication executes exclusively via secure Next.js Server Actions:

- **Strict Server Validation**: `signInAction` and `signUpAction` validate incoming FormData with Zod (`signInSchema` and `signUpSchema`), rejecting malformed emails and passwords under 8 characters before dispatching to Supabase Auth.
- **Double-Submit Protection**: Submissions are wrapped in React `useTransition` to prevent concurrent requests and race conditions.
- **Demo Account Action**: `demoSignInAction` signs in or auto-provisions a developer account directly using server environment variables (`DEMO_EMAIL`, `DEMO_PASSWORD`), keeping credentials off client bundles.
- **Email Confirmation Flow**: If email confirmation is enabled, the card gracefully transitions to a confirmation state with resend action capability.

### Open-Redirect Hardening

Redirect parameters (`?next=...`) are passed through `sanitizeRedirectUrl`:

- Rejects protocol-relative attacks (`//evil.com`, `///evil.com`).
- Rejects absolute URIs and script schemes (`https:`, `http:`, `javascript:`, `data:`).
- Rejects backslash injection (`/\evil.com`, `\evil.com`).
- Strips CRLF characters (`\r`, `\n`) to prevent HTTP response splitting.
- Falls back safely to `/quizzes`.

### Physical Motion & Anti-Slop Budget

- **3D Card Flip**: 180° Y-axis flip between Sign In and Sign Up faces over 900ms (`cubic-bezier(0.65, 0, 0.35, 1)`) with mid-flip lift (`scale: 1.04`, `z: 40px`). Keyboard shortcut `F` toggles faces when inputs are not focused.
- **Pointer Tilt & Input Freeze**: Smooth spring-damped tilt tracking pointer offset (max ±5°). Tilt freezes immediately upon input focus to ensure rock-solid typing.
- **Dynamic Holographic Sheen**: Radial light gradient overlay tracking pointer position with `mix-blend-overlay` at 14% opacity.
- **Damped Error Shake**: Damped horizontal nudge (`[0, -6, 4, -2, 0]` over 420ms) on validation or credential failure.
- **Success Slot Sequence**: 900ms exit transition where the button shows `✓`, the card glides down into a dark slot (`translateY: 125%`), background cards fade out, and `router.replace` executes.
- **Anti-Slop Compliance**: Zero `backdrop-filter`, zero blur filter halos, zero box-shadows, zero decorative emoji or purple tones.

## Live Leaderboard Architecture

The `/leaderboard` route delivers a 60fps real-time ranking experience powered by PostgreSQL triggers, RLS policies, and Supabase Realtime subscriptions.

### Aggregate Table vs Dynamic View Decision

Instead of evaluating expensive dynamic SQL queries with multi-table `JOIN` and `GROUP BY` aggregates on every user request, QuizCraft utilizes a dedicated `leaderboard_entries` aggregate table maintained by database triggers:

- **O(1) Indexed Reads**: Queries read from `leaderboard_entries` indexed on `(total_xp DESC, accuracy DESC, updated_at ASC)`, guaranteeing sub-millisecond responses regardless of attempt volume.
- **Trigger-Driven Materialization**: The `handle_new_attempt` PostgreSQL trigger automatically updates user totals (total XP, accuracy, cartridges completed) upon every quiz attempt insertion.
- **Deterministic Tie-Breaking**: Ranks are resolved by `total_xp DESC`, followed by `accuracy DESC`, and finally `updated_at ASC` (earliest earner wins the tie).

### Security Model & Row Level Security (RLS)

- **Zero Direct Client Writes**: `leaderboard_entries` has RLS enabled with `SELECT` permissions for authenticated clients, but completely denies client `INSERT`, `UPDATE`, or `DELETE`.
- **Server-Side Scoring**: Score increases and cartridge credit can only be written by the PostgreSQL `SECURITY DEFINER` trigger when an attempt record is created.
- **Secret Isolation**: `SUPABASE_SERVICE_ROLE_KEY` is isolated to secure server runtimes and never leaked to browser bundles.

### Realtime Event Handling & UI Transitions

- **PostgreSQL Change Feed**: Clients subscribe to `postgres_changes` on `leaderboard_entries`.
- **Optimistic Re-Ranking ("All Time")**: For the all-time view, incoming score events trigger local state re-ranking, computing relative rank deltas and animated `+XP` badges.
- **Debounced Window Refetch ("This Week" / "Today")**: For rolling time periods, score events trigger a 300ms debounced RPC call (`get_leaderboard(period)`) to avoid redundant calculations.
- **Layout Animations**: Rows transition position using Framer Motion spring physics (`stiffness: 380, damping: 34`) without layout shift.
- **Connection Resilience**: Automatically tracks online, offline, and visibility state (`document.visibilitychange`), re-syncing leaderboard standings when the window regains focus.

## "Carousel Room" 3D Intro Experience

The root route (`/`) features "Carousel Room", a 3D first-load intro animation where the viewer begins inside a rotating carousel ring of the actual landing cards sweeping past with deep perspective, before the camera pulls back as each card glides to its exact landing position.

### 3D Spatial Architecture

- **Perspective Viewport**: The hero wrapper enforces `perspective: 900px; perspective-origin: 50% 50%` with overflow hidden.
- **3D Card World**: The `.card-world` element maintains `transform-style: preserve-3d; position: absolute; inset: 0`.
- **5-Layer Card Hierarchy**:
  1. `.card-placement`: Pure CSS percentage anchor (`left`, `top`, `transform: translate(-50%, -50%)`, `transform-style: preserve-3d`).
  2. `.card-entrance`: GSAP target for `x`, `y`, `z`, `rotationY` (`transform-style: preserve-3d`).
  3. `.card-tilt`: Target for `rotation = finalRotation * P.p` (`transform-style: preserve-3d`), cleared with `clearProps: "transform"` on completion.
  4. `.card-float`: Idle float wrapper, activated strictly after intro completion.
  5. Faces:
     - `.card-front`: The existing card design, tags, and interactive mini-quiz.
     - `.card-back`: `#141416` fill, 1px inner border `rgba(242,240,234,0.16)`, centered QC ring mark at 42% width, `transform: rotateY(180deg)`.
     - Both faces enforce `backface-visibility: hidden` and `-webkit-backface-visibility: hidden`.
- **3D Flattening Avoidance**: Opacity is never animated on 3D parent wrappers (`.placement`, `.entrance`, `.tilt`, `.float`, or `.world`). Opacity is animated strictly on `.front` and `.back` face elements.

### Single Proxy Engine

Card transformations are driven by a single proxy object `const P = { th: 0, p: 0, f: 0 }` evaluated once per frame via `tl.eventCallback("onUpdate", layout)` using compiled `gsap.quickSetter` instances:
- `a = i * 360 / N + P.th` (DOM order spacing across ring).
- `R = (isMobile ? 0.3 : 0.22) * viewportWidth`.
- `zc = 520` (places the ring center close to the camera).
- `o = clamp((cos(r) + 0.35) / 0.5, 0, 1)` (smoothly dissolves cards behind the camera).
- `entrance.x = q * (vw/2 + R*sin(r) - finalCenterX)`.
- `entrance.y = q * (vh/2 - finalCenterY)`.
- `entrance.z = q * (zc - R*cos(r))`.
- `entrance.rotationY = q * (-ang)`.
- `tilt.rotation = finalRotation * P.p`.
- `faces.opacity = P.f * (1 - q * (1 - o))`.
- At `P.p = 1`, all cards sit precisely at `x: 0, y: 0, z: 0, rotationY: 0`, matching static CSS layout coordinates within 0.00px.

### Master Timeline (~3.3s)

1. **`0.00s`**: Logo mark standard draw begins at center (`z-50`). Ring draws in `0.6s` (`power3.inOut`); tail strikes in `0.2s` (`power4.out`) starting at `0.50s`. Card faces start at opacity 0 (`P.f = 0`).
2. **`0.30s`**: `P.f` tweens `0 -> 1` over `0.4s` (`power1.out`), materializing cards in perspective around the camera.
3. **`0.50s`**: `P.th` tweens `0 -> -330°` over `2.0s` (`power2.inOut`), sweeping cards across the screen.
4. **`0.80s`**: Mark scales to `0.5` and fades over `0.4s` (`power2.in`). Skip hint ("click to skip") fades in at bottom center.
5. **`1.60s`**: `P.p` tweens `0 -> 1` over `1.3s` (`expo.inOut`). Camera pulls back as cards fly to landing slots and un-tilt.
6. **`2.80s`**: Nav pill (`#nav`) fades in (`0.5s power2.out`). Headline lines (`.hero-headline-line`) rise 24px with fade (`0.7s expo.out, stagger 0.08s`).
7. **`3.30s`**: Timeline completes: transform props cleared, idle `.float` started, `.intro` class removed, main content unlocked.

### Gating, Skip & Accessibility Rules

- **Zero-Flash Gating**: A synchronous inline `<script>` in `<head>` checks session eligibility before paint and adds `.intro` to `<html>`. Pre-paint styles in `intro.css` prevent flash of un-animated content.
- **Session Play-Once**: Stored in `sessionStorage.getItem('qc_intro') === '1'`. Navigating between internal routes or refreshing never replays the intro.
- **Skip & Fast-Forward**: Clicking, tapping (`touchstart`), or pressing any key accelerates playback to `timeScale(4)` without jarring cuts.
- **Deep Links & Hash**: Visiting `/` with a `#hash` bypasses the intro immediately.
- **Manual Force**: Append `?intro=1` to force the intro to play on demand.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce`, skipping the 3D intro entirely and rendering static content.
- **Tab Visibility & Resize Guard**: If the tab is hidden or resized mid-intro, the engine instantly completes to `P.p = 1, P.f = 1` and cleans up.
- **Hard Failsafe**: A 4.5s timeout unconditionally removes the intro class and unlocks interaction.
- **Inert Main Content**: While the intro is playing, `<main>` is assigned `inert` to protect keyboard tab focus and screen readers.

## Team A

Chaitanya Shah (Lead), Yash Kruplani, Khushi Jaiswal, Toshita Nawaghare, Shifa Akbari, Atharva Thakre, Savya Agrawal

