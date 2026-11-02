# syntax=docker/dockerfile:1
# Multi-stage build for Next.js standalone output (based on the official Next.js with-docker example).
ARG NODE_VERSION=24-slim

# ---------- 1. Install dependencies ----------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# --ignore-scripts: no git hooks (husky) and no Supabase CLI download inside the image.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ---------- 2. Build ----------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are frozen into the JavaScript at BUILD time, so they are build args.
# Secrets (SUPABASE_SECRET_KEY) are NEVER build args: they are passed when the container starts.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=$NEXT_PUBLIC_GOOGLE_AUTH_ENABLED \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------- 3. Run ----------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ARG APP_VERSION=0.0.0
ARG GIT_COMMIT_SHA=unknown
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP_VERSION=$APP_VERSION \
    GIT_COMMIT_SHA=$GIT_COMMIT_SHA

# The standalone server does not include public/ or .next/static, so copy them next to it.
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Run as the image's built-in non-root user.
USER node
EXPOSE 3000

# slim images have no curl, so use Node's built-in fetch.
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

CMD ["node", "server.js"]
