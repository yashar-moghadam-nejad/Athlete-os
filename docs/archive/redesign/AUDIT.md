# Athlete OS V2 audit and implementation record

Baseline: remote staging 7545f88463baf63b3ebf8fe7d2a91224aa77e13d (verified with git ls-remote). The approved V2 request supersedes older presentation and Garmin scope restrictions; retired planning modules remain retired.

## Findings
- Next App Router, React server components, npm lockfile, Prisma/PostgreSQL and Auth.js. No frontend chart dependency.
- Duplicated Garmin sidebar/tabs; four-item mobile navigation adds a provider tab. Dashboard dominated by race countdown and repeats race list.
- Metric descriptions always visible; unavailable fields generate many cards. Vazirmatn named but not loaded.
- SVG charts lack axis labels and touch inspection; downsampled Series table loses access to omitted samples.
- Wellness months/years use Gregorian boundaries; recovery tab links discard date selection. Activity filters do not reject reversed dates.
- Activity summaries store metres and seconds; speed fields use m/s. FIT fields have their own units. Parent activity records excluded from child aggregation through parentId:null.
- FIT downloads and Garmin settings require athlete role. Existing coach assignment permits body/races, but no explicit permission exists for performance/recovery.
- Body already supports device-aware comparisons, segmental analysis and paper-aligned entry. Preserve its calculation and validation paths.
- Ingestion is isolated in client/adapters/worker and scripts. No ingestion changes are needed.

## Sequence
1. Tokens, self-hosted font, icons, responsive shell and compact metrics.
2. Shared Persian ranges and readable charts; sports summaries and details.
3. Integrated dashboard, performance, recovery and health.
4. Accurate synchronization presentation; preserve scheduler and controls.
5. Additive assignment sharing flags, secure read-only coach scope; body/race consistency.
6. Unit/integration/browser checks, build and acceptance report.

## Verification boundaries
Use only isolated test data. Never connect this workspace to the live Garmin worker. No production deployment or merge is authorized.
