# ── Node.js build stage ──────────────────────────────────────────────────────
FROM node:20-alpine AS base

# Set working directory
WORKDIR /app

# Copy package files first (better layer caching)
COPY package*.json ./

# Install production deps only
RUN npm ci --omit=dev

# Copy source
COPY . .

# ── Runtime ───────────────────────────────────────────────────────────────────
EXPOSE 5000

# non-root user for security
USER node

CMD ["node", "server.js"]
