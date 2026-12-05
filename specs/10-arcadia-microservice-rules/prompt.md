# Prompt: port `rules` to the Arcadia microservice APIs, release, move the docs tag

Task: port natural-language `rules` to the 6 Arcadia microservice API models, release them, update the manifest, and move the docs tag.

Repos: `C:\Users\ivangsa\workspace\arcadia-editions\`
- Targets: catalog-products-api, catalog-inventory-api, orders-checkout-api, payments-processing-api, fulfillment-shipping-api, notifications-consumer-api. Each has a `domain-model.zdl`.
- Source of the rules: `arcadia-editions-modulith-api/*-domain-model.zdl` (tag `release/service-all/v0.11.0`). It already has `rules (Entity) { @invariant name "…" … }` blocks for each bounded context.
- Syntax reference: `C:\Users\ivangsa\workspace\zenwave\zenwave-sdd\templates\zenwave-languages\` (Zdl.g4 and docs).

Steps for each repo:
1. Run `git status` and `git pull --rebase`. Don't touch unrelated changes.
2. Port the matching rules blocks from the modulith model into `domain-model.zdl`.
   - Adapt names to the microservice model: entity and field names may differ, and cross-context references become ids or events.
   - Only port rules that make sense inside that bounded context. Don't invent new ones.
3. Lint: `jbang zw -p Lint zdlFile=domain-model.zdl strict=true`. It must report 0 errors and 0 warnings. This needs zenwave-sdk >= 2.11.0-SNAPSHOT, because 2.10.0 fails on `rules`.
4. Regenerate the derived artifacts (asyncapi/openapi/avro) only if the repo's scripts do that.
   - Never hand-edit generated output.
   - If the output is wrong, report it, then fix the generator or use an overlay.
5. Add a `CHANGELOG.md` entry, in the same style as the existing ones.
6. Release with the repo's standard flow. See `api-product-workflows/docs/artifact-release-workflows-spec.md` and `.github/workflows/artifact-release.yml`.
   - Bump the minor version, e.g. 0.2.1 → 0.3.0. Rules are additive and the contracts don't change.
   - This creates `release/service-all/v<new>`.
   - Commit with a conventional commit message, then push `main` and the release tag.
7. In every repo you touched, move the docs tag:
   `git tag -fa website-docs/2026-12 -m "Pinned for zenwave360.io docs" origin/main && git push -f origin website-docs/2026-12`

Then:

8. In `arcadia-editions-architecture/zenwave-architecture.yml`, wait to validate that the `version` of each released service and of its artifacts to the new versions.
   - Validate the manifest the way the repo does it (see its README and scripts).
   - Commit, push, and move `website-docs/2026-12` in that repo too.
9. In every repo you touched, check that `git ls-remote --tags origin website-docs/2026-12` matches `origin/main`.

Report:
- for each repo, the rules ported and any skipped, with the reason
- the new versions and tags
- the lint results
- the manifest diff
- any generator issues

After this, the site page `src/content/docs/Examples/examples/arcadia-microservices.mdx` needs updating. It currently says the microservice ZDLs have no rules and shows the modulith ones. Also check the RemoteCode line ranges for these repos.
