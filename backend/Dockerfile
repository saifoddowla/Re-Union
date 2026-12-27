# ── BIAHS Reunion 2026 — Backend (Express + MongoDB) ──────────────
FROM node:20-alpine

WORKDIR /app

# Install production dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# App source
COPY . .

# Uploads dir (bind-mounted in compose so it survives rebuilds)
RUN mkdir -p uploads && chown -R node:node /app
USER node

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

CMD ["node", "src/server.js"]
