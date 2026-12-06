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

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl tini && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production TZ=Asia/Tehran
USER node
ENTRYPOINT ["/usr/bin/tini", "--"]

FROM runtime AS worker
ENV GARMIN_SCHEDULER_ENABLED=false
COPY --from=builder --chown=node:node /app/scripts/container-start.mjs /app/container-start.mjs
# Copy the worker's dependency closure, including the generated Prisma client and engine.
COPY --from=builder /app/node_modules/@prisma/client /app/operator/node_modules/@prisma/client
COPY --from=builder /app/node_modules/.prisma/client /app/operator/node_modules/.prisma/client
COPY --from=builder /app/node_modules/@garmin/fitsdk /app/operator/node_modules/@garmin/fitsdk
COPY --from=builder /app/node_modules/fflate /app/operator/node_modules/fflate
COPY --from=builder /app/node_modules/pg /app/operator/node_modules/pg
COPY --from=builder /app/node_modules/pg-cloudflare /app/operator/node_modules/pg-cloudflare
COPY --from=builder /app/node_modules/pg-connection-string /app/operator/node_modules/pg-connection-string
COPY --from=builder /app/node_modules/pg-int8 /app/operator/node_modules/pg-int8
COPY --from=builder /app/node_modules/pg-pool /app/operator/node_modules/pg-pool
COPY --from=builder /app/node_modules/pg-protocol /app/operator/node_modules/pg-protocol
COPY --from=builder /app/node_modules/pg-types /app/operator/node_modules/pg-types
COPY --from=builder /app/node_modules/pgpass /app/operator/node_modules/pgpass
COPY --from=builder /app/node_modules/postgres-array /app/operator/node_modules/postgres-array
COPY --from=builder /app/node_modules/postgres-bytea /app/operator/node_modules/postgres-bytea
COPY --from=builder /app/node_modules/postgres-date /app/operator/node_modules/postgres-date
COPY --from=builder /app/node_modules/postgres-interval /app/operator/node_modules/postgres-interval
COPY --from=builder /app/node_modules/split2 /app/operator/node_modules/split2
COPY --from=builder /app/node_modules/xtend /app/operator/node_modules/xtend
COPY --from=builder /app/scripts/garmin-sync.mjs /app/operator/scripts/garmin-sync.mjs
COPY --from=builder /app/src/features/garmin/*.mjs /app/operator/src/features/garmin/
CMD ["node", "/app/container-start.mjs"]

FROM builder AS admin-bundle
RUN node scripts/package-admin.mjs

FROM runtime AS runner
ENV NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
USER root
RUN useradd --uid 1001 --no-create-home --shell /usr/sbin/nologin garmin
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder /app/scripts/web-start.mjs /app/web-start.mjs
COPY --from=builder /app/scripts/container-start.mjs /app/container-start.mjs
COPY --from=builder /app/scripts/single-container-start.mjs /app/single-container-start.mjs
# The private worker closure is readable by its dedicated UID, but never writable by web.
COPY --from=worker /app/operator /app/operator
# Administrative tools are distinct from the worker closure, owned and traversable only by root.
COPY --from=admin-bundle --chown=0:0 /admin-bundle /opt/athlete-admin
RUN chmod 0700 /opt/athlete-admin && chmod -R go-w /opt/athlete-admin
EXPOSE 3000
CMD ["node", "/app/single-container-start.mjs"]

FROM runtime AS operator
COPY --from=builder /app/package.json /app/package-lock.json /app/operator/
COPY --from=builder /app/node_modules /app/operator/node_modules
COPY --from=builder /app/prisma /app/operator/prisma
COPY --from=builder /app/scripts/provision-users.mjs /app/scripts/provision-viewer.mjs /app/scripts/reset-password.mjs /app/scripts/check-db.mjs /app/operator/scripts/
COPY --from=builder /app/src/lib/identity.mjs /app/operator/src/lib/identity.mjs
CMD ["npm", "--prefix", "/app/operator", "run", "db:migrate"]

# Default Darkube target includes the isolated runtime and manual root-only administration.
FROM runner AS staging
