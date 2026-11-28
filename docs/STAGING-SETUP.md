# Staging foundation

This supersedes the local setup sequence in README for this cloud-only setup. Existing reference documents are preserved.

## Current scope
Persian RTL placeholder only; no login, user records, training or race modules. /api/health is liveness only and does not claim database readiness. PostgreSQL connectivity was tested against an ephemeral CI database, not a provisioned staging database.

## Darkube configuration after reviewed merge
- Repository: yashar-moghadam-nejad/Athlete-os; branch: staging
- Dockerfile: ./Dockerfile; build context: .
- Port: 3000; command/arguments: blank (image default)
- HTTP liveness/readiness for foundation: /api/health
- Automatic deployment: keep disabled until reviewed rollout
- Runtime: Node 24, non-root user, standalone Next.js image
- Existing app: athlete-os-staging, namespace athlete-os, cluster hamravesh-c11
- No persistent application disk needed for this placeholder. Do not provision a DB until its plan and private networking are approved.

## Validation
GitHub run https://github.com/yashar-moghadam-nejad/Athlete-os/actions/runs/46140036947 passed npm ci, npm run lint, npm run typecheck, npm run build, npm run check:db, docker build and container HTTP smoke checks.
The lockfile was downloaded unchanged from this successful run. TypeScript 7 was incompatible with typescript-eslint; TypeScript 5.9.3 passed. Direct package versions are exact; transitive versions are locked.
No local runtime was installed or started. The original failed Darkube deployment remains unchanged until this PR is reviewed and merged. Issue #1 remains open until staging acceptance.
