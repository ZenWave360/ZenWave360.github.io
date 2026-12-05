# D · Shopping cart as a DDD example + BackendApplication rewrite

## Goal
Rewrite `src/content/docs/SDK/BackendApplication.mdx` (`/docs/zenwave-sdk/backend-application/`) as a code walkthrough in the style of `modulith-clinical-tool-jpa.mdx`. The running example is `zenwave-playground/examples/asyncapi-shopping-cart`, after enriching its model so it is real DDD and not CRUD. Using it keeps the site from always showing Arcadia, and it is Java, the default.

## Repos
- `C:\Users\ivangsa\workspace\zenwave\zenwave-playground\examples\asyncapi-shopping-cart`: `shopping-cart/zenwave-model.zdl`, `shopping-cart/zenwave-scripts.zw`, `apis/` (asyncapi + avro), `client/`.
- Site: BackendApplication.mdx and `src/content/docs/Examples/examples/asyncapi-shopping-cart.mdx`.
- Tutorial: `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\content\tutorials\2026-03-04-asyncapi-shopping-cart-summary.md`.

## D1 · Enrich the model (agent) → **checkpoint: Iván reviews the ZDL diff**
Gaps in the current model and the changes to make:
1. **Lifecycle:** add `status` with `OPEN → CHECKED_OUT` via `@lifecycle`/`@transition`. Checkout becomes the command `@post("/{customerId}/checkout")` instead of `@delete`. `ABANDONED` is out of scope.
2. **Items:** replace the `@json items Item[]` keyed by `name` with `@embedded` items that have `productId`/`sku`, `quantity` and `unitPrice`, plus a `Money` value object (amount, currency).
3. **Rules:**
   ```
   rules (ShoppingCart) {
     @invariant checkedOutIsFinal "..."
     @invariant onePerProduct "adding an existing product adds quantity, never a second line"
     @invariant cartTotal "total = Σ quantity × unitPrice, single currency"
     nonEmptyCheckout "..."
     quantityBounds "1..N; updating to 0 removes the line"
   }
   ```
   Check the current syntax in `C:\Users\ivangsa\workspace\zenwave\zenwave-sdd\skills\*\references\zenwave-languages\`.
4. **Side-effect-free reads:** `loadShoppingCart` (GET) must not emit `ShoppingCartCreated`. Either add an explicit `createShoppingCart`/get-or-create command, or state the behaviour as a rule. Propose one.
5. Update the events to match: item shape and a checkout payload with the total.

## D2 · Regenerate and align (agent)
- Regenerate the provider. Update the asyncapi + avro schemas in `apis/` and the `client/` consumer. Implement the rules in the service where the generator leaves stubs.
- `mvn verify` passes for every module. The README run instructions still work (docker compose, Kafka, schema registry).
- **Never hand-edit generator output** (openapi.yml, asyncapi.yml, avsc, generated code); no hand-maintained asyncapi.yml. If output is wrong: report it (generator-issues list), fix the generator if bug/missing feature, or apply an overlay (generation-time correction). Note `@inline` inputs intentionally behave differently.

## D3 · Tag
- Commit, then create the zenwave-playground tag **`v20261205`**. The previous tag is `v20260120`.

## D4 · Site pages (agent)
- BackendApplication walkthrough:
  1. ZDL with rules
  2. `.zw` script
  3. generated code per layer via `CodeGeneration`
  4. where the rules land (the LLM last mile)
  5. how to run
- Keep the existing conceptual content (layers, aggregates, events), shortened.
- Items modelling (D1 decision): the example uses `@json items CartItem[] {...}`. Document both options: `@json` embedded value objects (JSON column, used here) vs a `@OneToMany` relationship to an item entity. Explain when to pick each (JPA has no embedded arrays; aggregate boundary; querying lines).
- Pin every `RemoteCode` URL to the D3 tag.
- Update `asyncapi-shopping-cart.mdx` wherever its snippets or line ranges broke.

## D5 · Tutorial (agent) → **checkpoint: Iván reviews**
- Update the ivangsa.com tutorial to match the new model and links. Iván's voice: run the `humanize-article` skill.

## Acceptance
- Builds pass in the playground and the site. Every `RemoteCode` URL contains the new tag.
- The model has a lifecycle, embedded items with `Money`, and a `rules` block.
- The tutorial and both site pages are consistent with the tagged code.
