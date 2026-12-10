# Validation evidence

| Check | Result |
|---|---|
| GitHub `git ls-remote` and fresh staging clone | Base `84d197d27c5ba3a76ce97b0bfd7235453e3c002b`. Requested feature ref initially absent. |
| GitHub issue and PR lookup | Matching open #81. Closed #82 uses a different head. No exact PR existed at bootstrap. |
| Toolchain | Node 24.22.3, npm 11.21.3. Repository uses package-lock and Node 24. Local gh has no authenticated account. |
