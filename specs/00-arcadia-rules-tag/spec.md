# 0 · Arcadia: rules + common docs tag

Owner: **Iván (manual)**. This spec blocks C.

## Status (2026-12-05): done
- Tag **`website-docs/2026-12`** is in all 21 arcadia repos, equal to `origin/main`.
  - modulith-api: includes `release/service-all/v0.11.0`, which has the ZDL rules.
  - architecture: includes `bf5f9b6 feat(place-order-flow): add rules and invariants to flow`.

## Remaining tasks
1. To move the tag in a repo:
   `git tag -fa website-docs/2026-12 -m "Pinned for zenwave360.io docs" origin/main && git push -f origin website-docs/2026-12`
2. Optional: add rules to the six microservice `*-api/domain-model.zdl` files, then move the tag in those repos the same way.
3. Any later change C cites: move the tag. Never pin docs to `main`.

## Acceptance
- `git ls-remote --tags origin website-docs/2026-12` resolves in every repo C links to. In architecture it contains the rules commit.
