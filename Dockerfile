FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS builder
ENV NEXT_TELEMETRY_DISABLED=1 TOKIO_WORKER_THREADS=1 RAYON_NUM_THREADS=1
COPY . .
RUN npm run db:generate && npm run lint && npm run typecheck && npm run build

FROM builder AS migration
ENV NODE_ENV=production
CMD ["npm", "run", "db:migrate"]

FROM node:24-bookworm-slim AS runner
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl tini && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 TZ=Asia/Tehran
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

# Staging runs the web server and optionally schedules the existing operator Worker.
FROM runner AS staging
ENV GARMIN_SCHEDULER_ENABLED=false
COPY --from=builder --chown=node:node /app/scripts/container-start.mjs /app/container-start.mjs
COPY --from=builder --chown=node:node /app/package.json /app/package-lock.json /app/operator/
COPY --from=builder --chown=node:node /app/node_modules /app/operator/node_modules
COPY --from=builder --chown=node:node /app/prisma /app/operator/prisma
COPY --from=builder --chown=node:node /app/scripts/provision-users.mjs /app/operator/scripts/provision-users.mjs
COPY --from=builder --chown=node:node /app/scripts/provision-viewer.mjs /app/operator/scripts/provision-viewer.mjs
COPY --from=builder --chown=node:node /app/src/lib/identity.mjs /app/operator/src/lib/identity.mjs
COPY --from=builder --chown=node:node /app/scripts/reset-password.mjs /app/operator/scripts/reset-password.mjs
COPY --from=builder --chown=node:node /app/scripts/garmin-sync.mjs /app/operator/scripts/garmin-sync.mjs
COPY --from=builder --chown=node:node /app/src/features/garmin/*.mjs /app/operator/src/features/garmin/
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "/app/container-start.mjs"]
