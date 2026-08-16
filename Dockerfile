# Base image
FROM node:20-alpine AS base
WORKDIR /app
# Enable corepack for npm/pnpm/yarn modern management if needed, but we'll stick to npm workspaces.
# Install turbo if we want it later, for now just standard npm

# Dependency installation stage
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/frontend/package.json ./apps/frontend/
COPY apps/backend/package.json ./apps/backend/
COPY packages/shared/package.json ./packages/shared/
RUN npm ci

# Builder stage
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build shared first
RUN npm run build --workspace=packages/shared
# Build apps
RUN npm run build --workspaces

# Development stage (used for docker-compose overrides if needed)
FROM base AS runner-backend
ENV NODE_ENV=production
COPY --from=builder /app/apps/backend/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
# Re-install only production dependencies in a real setup, but for now we copy all to keep it simple.
CMD ["node", "dist/server.js"]

# Runner for frontend can be added later if deploying as container instead of Vercel.
