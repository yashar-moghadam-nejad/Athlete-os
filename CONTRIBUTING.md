# Contributing to Athlete OS

This private workspace uses [AGENTS.md](AGENTS.md) as the repository policy for all contributors. Start with [current scope](docs/product/CURRENT_SCOPE.md) and the [development guide](docs/development/DEVELOPMENT.md).

## Branches and review

- `main` tracks approved releases. `staging` is the integration and test branch.
- File or select a tracking issue with clear acceptance criteria. Pull the latest `staging` and branch using `feature/{issue-number}-{description}`, `fix/…`, `chore/…`, `security/…`, `docs/…`, `refactor/…` or `hotfix/…`. Use a short lowercase, hyphenated description.
- Keep commits focused and open a PR against `staging`. Record exact checks, results, environment and unresolved acceptance criteria. Update current docs and [Unreleased](CHANGELOG.md#unreleased) when applicable.
- Obtain owner approval before merging. Squash focused working PRs when useful. Use a merge commit for reconciliation and release promotion so both branch histories stay reachable. See [release gates](docs/releases/README.md).
- Close issues with evidence after their acceptance criteria are met. Preserve issues with outstanding hosted or device verification. Verify deployment when required and delete only integrated working branches. Use a standalone `Close on staging: #<issue-number>` line in the PR body for each fully verified issue to close after merge; use `Related: #<issue-number>` for work that still needs acceptance. Do not opt in an incomplete issue. GitHub deletes merged head branches automatically; never use `main` or `staging` as a disposable PR head.

## Commit messages

Use Conventional Commits in the form `type(scope): summary`. Scope is optional and should identify the affected module when useful. Use `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`, `build` or `revert`. For example, `docs(operations): clarify database restore checks`. Use a `BREAKING CHANGE:` footer for an approved breaking change. Keep existing commit history intact.

## Definition of Done

- Acceptance criteria match the reviewed behavior. Relevant regressions, lint, type checking and production build pass with recorded results.
- Review authorization and privacy impact, schema and migration implications, documentation and rollback. State any inapplicable item with a reason.
- The owner reviews the PR and authorizes merge. Where required, an authorized operator verifies deployment separately and records the reviewed commit, rollout results and unresolved checks.
- Resolve linked issues and remove obsolete branches only after preserving relevant work and recording the evidence.

Use the Type, Priority and Area labels to triage issues. Select one primary type, one priority and the relevant areas. High priority covers urgent operational dependencies or security assurance, medium covers planned work and acceptance gaps, and low covers deferrable work. Reserve critical for immediate containment or a confirmed release blocker.

## V6 Integration API coverage

Each PR introducing or changing athlete-domain data (relational, registered JSON, FIT/sample or calculated metrics) must update the inventory/dictionary, approved projection, units and null semantics, privacy/scope, discovery/OpenAPI, tests and justified exclusions. Infrastructure and arbitrary provider JSON remain denied. See [V6 audit checkpoint](docs/integrations/v6/AUDIT.md). Do not bypass the incomplete V6 release gate or widen existing live grants. Record coverage validation evidence and unresolved gaps in the PR.
