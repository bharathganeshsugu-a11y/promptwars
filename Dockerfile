# Multi-stage build for optimal image size and security

# Stage 1: Builder (needs ALL deps including devDependencies)
FROM node:20-alpine AS builder

WORKDIR /app

# Install ALL dependencies (dev + prod) needed to compile Next.js
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Set dummy build-time env vars so Next.js can compile
ARG NEXT_PUBLIC_GEMINI_API_KEY
ARG ENCRYPTION_MASTER_KEY
ENV NEXT_PUBLIC_GEMINI_API_KEY=$NEXT_PUBLIC_GEMINI_API_KEY
ENV ENCRYPTION_MASTER_KEY=$ENCRYPTION_MASTER_KEY
ENV NEXT_TELEMETRY_DISABLED=1

# Build the Next.js application
RUN npm run build

# Stage 2: Runtime (lean image, prod deps only)
FROM node:20-alpine AS runner

WORKDIR /app

# Install dumb-init for proper PID 1 signal handling
RUN apk add --no-cache dumb-init

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Copy built artifacts from builder
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Switch to non-root user
USER nextjs

# Expose port (Cloud Run requires 8080)
EXPOSE 8080

ENV PORT=8080
ENV HOSTNAME="0.0.0.0"
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the standalone Next.js server
CMD ["node", "server.js"]
