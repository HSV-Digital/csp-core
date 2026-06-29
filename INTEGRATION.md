# Integrating `@hsv/csp-core` into `pupp-ms-csp-partner`

This guide explains how to wire the `@hsv/csp-core` library into the main
`agent-b` monorepo (`pupp-ms-csp-partner`), module by module, and exactly where
each piece lands.

> **Status of the library:** clean build (all 10 subpath exports resolve),
> typecheck clean, 150/150 tests green. Ready to consume.

---

## 1. Integration model — `@repo/shared` re-exports `@hsv/csp-core`

The main repo already has a first-party package, **`@repo/shared`**, imported in
**64 files** across `apps/web` and `apps/api` (e.g. `@repo/shared`,
`@repo/shared/gtm-manifest`). Several of its source files are the *originals*
this library was extracted from:

| `packages/shared/src/*` | LoC | Now lives in csp-core |
|---|---|---|
| `gtm-manifest.ts` | 270 | `@hsv/csp-core/gtm` |
| `rules-engine.ts` | 626 | `@hsv/csp-core/pricing` |
| `regional-pricing.ts` | 760 | `@hsv/csp-core/pricing` |
| `scenario-allocation.ts` | 121 | `@hsv/csp-core/pricing` |
| `seat-range.ts` | 65 | `@hsv/csp-core/pricing` |
| `admin-analytics-filters.ts` | 78 | `@hsv/csp-core/filters` |

**Strategy: do NOT touch the 64 import sites.** Instead, make `@repo/shared`
re-export from `@hsv/csp-core`. Each consumer keeps writing
`import { GTM_MANIFEST } from '@repo/shared'`; the symbol now resolves to the
library. This is the zero-drift approach — one source of truth, no app churn.

```
apps/web ─┐
          ├─► @repo/shared ──► @hsv/csp-core  (single source of truth)
apps/api ─┘        │
                   └─ keeps shared-only modules that aren't extracted yet
```

---

## 2. Prerequisites

1. **Publish or link the library.** Either:
   - Publish `@hsv/csp-core` to the registry and add it as a dependency, or
   - Local dev: `npm pack` here, or add it to the turbo workspace (e.g. copy/
     symlink under `packages/csp-core`) and reference by `"*"`.
2. Node `>=20` (already required by both repos).
3. Build the library first (`npm run build`) — consumers import from `dist`.

Add to `packages/shared/package.json`:

```jsonc
"dependencies": {
  "@repo/types": "*",
  "@hsv/csp-core": "^0.1.0"   // or "*" if vendored as a workspace package
}
```

---

## 3. Per-module wiring — what to replace and where

For each extracted module, **replace the body of the `shared` source file with a
re-export.** Example for GTM:

```ts
// packages/shared/src/gtm-manifest.ts  — BEFORE: 270 lines of data
// AFTER:
export * from '@hsv/csp-core/gtm';
```

Repeat per file:

| `@repo/shared` file → becomes | Re-export line | Downstream consumers (unchanged) |
|---|---|---|
| `gtm-manifest.ts` | `export * from '@hsv/csp-core/gtm';` | `apps/api/src/gtm/gtm.service.ts` (`GTM_MANIFEST`), `apps/web/.../AssetsLeftColumn.tsx`, `AssetsPageContent.tsx` |
| `rules-engine.ts` | `export * from '@hsv/csp-core/pricing';` | `apps/web/src/lib/rules-engine.ts`, proposal/dashboard components |
| `regional-pricing.ts` | `export * from '@hsv/csp-core/pricing';` | currency/pricing surfaces in web + api |
| `scenario-allocation.ts` | `export * from '@hsv/csp-core/pricing';` | proposal scenario components |
| `seat-range.ts` | `export * from '@hsv/csp-core/pricing';` | dashboard filters, seat displays |
| `admin-analytics-filters.ts` | `export * from '@hsv/csp-core/filters';` | dashboard filter options |

> Note: `pricing`, `regional-pricing`, `scenario-allocation`, `seat-range`, and
> `rules-engine` all live under the **`@hsv/csp-core/pricing`** subpath. If two
> shared files both re-export `/pricing`, that's fine — but make sure their
> symbol sets don't collide in the `@repo/shared` barrel (`packages/shared/src/index.ts`).
> Prefer pointing the barrel at the subpaths directly and deleting the redundant
> shared files once each consumer is verified.

### Modules consumed directly by the apps (no `shared` equivalent)

These library subpaths cover web/api code that isn't in `packages/shared`. Adopt
them by importing the subpath where the hardcoded logic currently lives:

| Library subpath | Replaces / powers | Where in main repo |
|---|---|---|
| `@hsv/csp-core/skus` | `STARTING_SKUS`, `ENDING_SKUS`, `VALID_UPGRADE_PATHS`, `UPGRADE_PRICING_MATRIX`, `INCENTIVE_RATES` | SKU config in web proposal/pricing libs |
| `@hsv/csp-core/currencies` | `formatCurrency`, `formatNumber`, `formatDate`, … | `apps/web/src/lib/format-utils.ts`, `currency-*` |
| `@hsv/csp-core/incentives` | `CSP_CORE_RATE`, `STRATEGIC_ACCELERATOR_RATE`, `TOTAL_INCENTIVE_RATE` | incentive calc in pricing surfaces |
| `@hsv/csp-core/locales` | `PLAN_*` i18n keys, `isQuebecLocation`, plan translations | `apps/web/src/i18n/*`, plan copy |
| `@hsv/csp-core/uploads` | `MAX_UPLOAD_BYTES`, CSV schemas, row validators, reseller guardrails | `apps/web/src/lib/data-parser.ts`, demo/upload APIs; api upload validation |
| `@hsv/csp-core/gtm` | `RESOURCE_CATALOG`, `getResourceGroupsForSkus`, email links | `AssetsLeftColumn.tsx` → render groups (see §5) |

---

## 4. The GTM assets refactor (the live work)

The `gtm` module is the most recently reworked. After re-exporting it through
`@repo/shared`, update `apps/web/src/components/proposal/AssetsLeftColumn.tsx`:

1. Compute groups from the selected SKUs:
   ```ts
   import { getResourceGroupsForSkus, RESOURCE_CATALOG } from '@repo/shared';
   const groups = getResourceGroupsForSkus(selectedSkuIds);   // ['copilot_business', 'defender', ...]
   ```
2. Render each `RESOURCE_CATALOG[group]` — its `kit`, `downloads`, and
   `linkSections` — instead of the old per-SKU branching.
3. Delete the now-dead hardcoded link/email constants from the component.
4. Per-SKU Sales Guidance PDFs (`SALES_ENABLEMENT_PDFS`) stay keyed by SKU,
   shown alongside the groups.

Campaign emails already carry direct blob `url`s (Defender 1–7 →
`defender-resources/`, Purview 8–11 → `purview-resources/`), so they render as
direct links — no on-disk resolution needed.

---

## 4b. Owning SKU/plan translations in the library (`getPlanMessages`)

Previously the library shipped only the i18n **key contract** (`PLAN_*_KEY` in
`locales/plan-translations.ts`); the translated strings lived in
`apps/web/messages/<locale>.json`. So editing a SKU description or highlight
forced a matching edit across all 8 locale JSONs in this repo. The library now
**owns the values too**, via `@hsv/csp-core/locales`:

- `getPlanMessages(locale)` → `{ proposal: { plans, features, capabilities } }`,
  ready to merge into next-intl messages. English is derived from
  `upgrade-matrix.ts` (canonical, never drifts); other locales come from
  `locales/messages/plan-translations-data.ts` with per-key English fallback.
- `PLAN_OWNED_NAMESPACES` = `['proposal.plans','proposal.features','proposal.capabilities']`
  — the subtree the library now owns.

**Wire it once** in `apps/web/src/i18n/request.ts` (the only change needed —
components keep using the same `proposal.*` keys):

```ts
import { getPlanMessages } from '@repo/shared';   // re-exported from @hsv/csp-core/locales

const appMessages = (await import(`../../messages/${locale}.json`)).default;
// library wins for the plan namespaces; app keeps everything else
const messages = deepMerge(appMessages, getPlanMessages(locale));
return { locale, messages };
```

Then **delete** `proposal.plans`, `proposal.features`, and `proposal.capabilities`
from every `apps/web/messages/<locale>.json` — they're now sourced from the
library. After this, changing plan copy *or its translations* is a library-only
edit (bump the dep, no `messages/*.json` churn).

> **Status: wired (csp-core 0.2.0).** `packages/shared` re-exports `getPlanMessages`
> (`src/plan-messages.ts`), `apps/web/src/i18n/request.ts` deep-merges it, and the
> `proposal.{plans,features,capabilities}` namespaces were removed from all 8
> `apps/web/messages/*.json`. All five fields — including `tagline`, `oneLiner`,
> and `capabilities`, which were English-only before — are now translated for all
> 8 locales in `locales/messages/plan-translations-data.ts`. To change any plan
> copy or translation, edit the library and republish; the app needs no change.

---

## 5. What stays in `@repo/shared` for now (not yet extracted)

Leave these as-is — they have no csp-core equivalent yet:

- `proposal-options-email.ts` (246 LoC)
- `upgrade-matrix.ts` (267 LoC) — note `skus` already exports `VALID_UPGRADE_PATHS`
  / `UPGRADE_PRICING_MATRIX`; reconcile before extracting to avoid a split source.

---

## 6. Rollout order & verification gates

Do it one module at a time, lowest-risk first, verifying after each:

1. `gtm-manifest.ts` → `@hsv/csp-core/gtm` (data-only, lowest risk)
2. `admin-analytics-filters.ts` → `/filters`
3. `seat-range.ts`, `scenario-allocation.ts` → `/pricing`
4. `regional-pricing.ts`, `rules-engine.ts` → `/pricing` (highest value, most consumers)

After each swap, from the monorepo root:

```bash
turbo run build --filter=@repo/shared   # shared compiles against the library
turbo run typecheck                     # 64 consumers still type-check
turbo run test                          # web + api suites green
```

Gate the release: do not delete a `shared` source file until its consumers build,
type-check, and test green against the re-export. Because `@repo/shared` is the
single seam, a regression shows up immediately at one of these gates rather than
leaking into the apps.

---

## 7. Summary

- **Seam:** `@repo/shared` re-exports `@hsv/csp-core`; the 64 app import sites
  never change.
- **Coverage today:** `gtm`, `pricing` (rules-engine, regional-pricing,
  scenario-allocation, seat-range), `filters`, plus app-direct `skus`,
  `currencies`, `incentives`, `locales`, `uploads`.
- **Still local:** `proposal-options-email`, `upgrade-matrix`.
- **Verify** with `turbo build/typecheck/test` after each module swap.
</content>
</invoke>
