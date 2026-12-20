# Rightful ID — "My Account" portal (my.rightfulstack.com)
# Multi-stage build: pnpm install + Next.js standalone build, then a slim
# runtime image serving .next/standalone/server.js. Respects the PORT env.

FROM node:22-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm@10.28.2

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
ENV NEXT_PUBLIC_BASE_PATH=""
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm run build

FROM node:22-alpine AS runtime
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Standalone server + static assets + public files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
ENV NODE_ENV="production" \
    HOSTNAME="0.0.0.0" \
    PORT="3000" \
    NEXT_TELEMETRY_DISABLED=1

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${PORT}/ready" || exit 1

CMD ["node", "server.js"]
