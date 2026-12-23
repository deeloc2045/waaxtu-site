# ---- Build stage ----
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy application source
COPY . .

# Build-time environment variables for Vite (set as Build Variables in Coolify)
ARG VITE_TONSSBASE_URL
ARG VITE_TONSSBASE_ANON_KEY
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_SUPABASE_STORAGE_BUCKET=waaxtu-media
ARG VITE_ADMIN_SECRET_PATH=/gestion-waaxtu-x9k2p7m4

ENV VITE_TONSSBASE_URL=$VITE_TONSSBASE_URL
ENV VITE_TONSSBASE_ANON_KEY=$VITE_TONSSBASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_STORAGE_BUCKET=$VITE_SUPABASE_STORAGE_BUCKET
ENV VITE_ADMIN_SECRET_PATH=$VITE_ADMIN_SECRET_PATH

# Generate sitemap, build Vite frontend, and bundle Express server
RUN npm run build

# ---- Production stage ----
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install production dependencies only
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy built artifacts and required runtime directories
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/data ./data
COPY --from=builder /app/public ./public

# Ensure persistent data directory exists
RUN mkdir -p /app/data/seo-cache

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "dist/server.cjs"]
