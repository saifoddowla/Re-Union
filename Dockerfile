# ── BIAHS Reunion 2026 — Frontend (Next.js 14) ────────────────────
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# The browser calls same-origin /api; this only feeds next.config rewrites
# (server-side proxy) and SSR fetches. Points at the backend container.
ARG NEXT_PUBLIC_API_URL=http://backend:5000
ARG NEXT_PUBLIC_SITE_URL=https://boiraschoolreunion.com
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ── Runtime stage ────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy the built app + production deps
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.js ./next.config.js
# Static assets (school crest, reunion badge, etc.) served by `next start`
COPY --from=builder /app/public ./public

USER node
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000

CMD ["npm", "run", "start"]
