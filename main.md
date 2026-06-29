# CSP Partner Core Library — Build Context

> **Read this first.** This document gives Claude (or any contributor) the full context
> needed to extract our shared CSP-partner business logic into a standalone, publishable
> npm library. Once built, every codebase that today copy-pastes this logic will install
> the package and upgrade by bumping a version instead of editing N repos by hand.

---

## 1. Purpose & Motivation

We operate **multiple codebases** (partner portals, reseller portals, demo apps, proposal
generators) that all share the same Microsoft CSP business logic:

- SKU journey / upgrade paths
- SKU pricing (regional, list vs promo)
- Currencies (conversion, symbols, formatting, regional fallback)
- SKU content: titles, descriptions, taglines, highlights, solution capabilities
- Incentives (CSP Core, Strategic Accelerator, Growth Accelerator)
- Languages / locales (supported set, detection, Quebec/fr-CA rules)
- Resources (canonical resource link definitions)
- File-upload guardrails (size limits, allowed types, CSV schema/validation)

Today this code is duplicated. A bug fix or a Microsoft pricing change means editing every
repo. **The library makes this logic the single source of truth.** Fix once → publish a new
version → consumers `npm update`.

### Decisions already made (do not re-litigate)

| Decision | Choice |
| --- | --- |
| **Distribution** | **Public npm registry** (npmjs.com). |
| **Scope of contents** | **Core logic only** — pure TypeScript. **No React, no JSX, no Next.js, no NestJS.** |
| **Module formats** | Dual ESM + CJS, with `.d.ts` types. |
| **Node target** | ES2022, Node `>=20`. |

> ⚠️ **Public registry implications.** This package will be publicly downloadable. The
> regional pricing tables, conversion rates, incentive rates, and SKU promo prices **will be
> public**. Confirm with the business that this is acceptable before the first `npm publish`.
> If any value is contractually sensitive, leave it out of the package and inject it from the
> consuming app (see §6, "Configuration injection").

---

## 2. What goes in vs. what stays out

The library is **framework-agnostic pure TS**. Use this rule: *if it imports React, Next.js,
NestJS, `next-intl`, `multer`, a DB client, or touches `process.env` / network, it does NOT
belong in the library.* Extract the pure logic; leave the framework glue in each app.

### ✅ IN (extract these)

| Area | Source of truth in this repo |
| --- | --- |
| SKU journey types & upgrade matrix | `packages/shared/src/upgrade-matrix.ts`, `packages/types/src/index.ts` |
| Regional pricing, currency conversion, symbols, locale-for-formatting | `packages/shared/src/regional-pricing.ts` |
| Pricing / margin / scenario calculations | `packages/shared/src/rules-engine.ts` |
| Multi-scenario baseline allocation | `packages/shared/src/scenario-allocation.ts` |
| Seat-range helpers | `packages/shared/src/seat-range.ts` |
| Incentive engine + rate constants | `packages/shared/src/rules-engine.ts` (`calculateIncentives`), `upgrade-matrix.ts` |
| SKU content (title/desc/tagline/highlights/capabilities) | `packages/shared/src/upgrade-matrix.ts` (`ENDING_SKUS`) |
| Supported currencies & currency config | `packages/shared/src/regional-pricing.ts`, `apps/web/src/i18n/currency-config.ts` |
| Supported locales + detection logic | `apps/web/src/i18n/config.ts`, `apps/web/src/i18n/detect.ts`, Quebec rule in `apps/web/src/proxy.ts` |
| Plan-translation **key maps** (string keys only) | `apps/web/src/lib/plan-translations.ts` |
| Resource link definitions | `apps/web/src/lib/pdf-generator.tsx` (`RESOURCE_LINKS`) |
| Upload guardrail **rules** (max size, allowed ext/mime, validators) | `apps/api/src/upload/upload.controller.ts`, `apps/web/src/components/shared/FileUpload.tsx` |
| CSV schema, header aliases, normalizers, row validation | `apps/api/src/subscription-seed/csv-schema.ts`, `apps/web/src/lib/data-parser.ts`, `apps/web/src/lib/reseller-csv-parser.ts` |
| Pure formatting helpers | `apps/web/src/lib/format-utils.ts` (`formatCurrency`, compact/abbreviated) |

### ❌ OUT (leave in the consuming apps)

- React components: `FileUpload.tsx`, `ScenarioCard.tsx`, `currency-context.tsx` (React context).
- Next.js `proxy.ts` middleware wiring, cookie writing, `next-intl` setup. *(Port the pure
  `resolveQuebecLocale` / `pickLocaleFromAcceptLanguage` decision functions; leave the
  request/response/cookie handling in the app.)*
- NestJS controllers/services, `multer` interceptors, BullMQ jobs, DB schema (`apps/api/src/database/schema.ts`).
- Translation **message JSON** (`apps/web/messages/*.json`) — ship the **keys**, not the copy.
  (Optional future package `@scope/csp-i18n-messages`; out of scope for v1.)
- Actual asset/CDN URLs and theme files (`themes/brand-a.ts`, `site-assets.ts`) — brand-specific.
- Anything reading `process.env` (e.g. `FREEIPAPI_KEY`, geo-IP fetch). Keep the network call in
  the app; the library only exposes the pure "is this location Quebec?" predicate.

---

## 3. Domain reference (so the API is designed correctly)

### 3.1 SKU model

**Starting SKUs** (what the customer has today) — `upgrade-matrix.ts:8-13`:
`bb` Business Basic, `bs` Business Standard, `bp` Business Premium, `other` (none/unknown).

**Ending SKUs** (upgrade targets) — `upgrade-matrix.ts:15-161`, 6 total:
`bs_cb`, `bp_cb`, `bp_cb_purview` (AI path); `bp_defender`, `bp_purview`,
`bp_defender_purview` (Security path).

`EndingSku` interface (`packages/types/src/index.ts:118-129`):
```ts
interface EndingSku {
  id: string;
  name: string;
  upgradeType: 'AI' | 'Security';
  listPrice: number;
  promoPrice: number;
  tagline: string;
  oneLiner: string;
  description: string;
  planHighlights: string[];
  solutionCapabilities: string[];
}
```

**Valid upgrade paths** (`upgrade-matrix.ts:163-195`): `bb`/`bs` → all except themselves;
`bp` → the 5 bp_* targets; `other` → all 6.

**Journey** (`rules-engine.ts:26`): `type ScenarioJourney = 'renewal' | 'new_customer'`.
Resolved as `new_customer` when starting SKU is `other`, else `renewal`
(see `AssetsPageContent.tsx:334-342`).

### 3.2 Currencies & regions

- Supported currencies (`regional-pricing.ts:158-170`): `USD, CAD, BRL, NZD, AUD, NOK, GBP, DKK, SEK, EUR, INR`.
- Country→currency map (`regional-pricing.ts:101-120`). **Malaysia (MY) & Singapore (SG)
  intentionally map to USD** — preserve this; it is by design, not a bug.
- Conversion: USD is the bridge currency; `CONVERSION_RATES[from][to]` (`regional-pricing.ts:235-289`).
- Symbols (`:122-138`), locale-for-formatting (`:186-198`).
- `buildRegionalPricingContext()` (`:598-666`) resolves country→currency with a documented
  fallback chain (missing → US, unknown → US, LATAM-except-Brazil → US/USD). Returns a
  `RegionalPricingContext` with a `fallbackApplied` flag and `fallbackReason`.

### 3.3 Pricing & incentives

Key functions in `rules-engine.ts`:
- `annualizeMonthlyPrice(monthly, seats)` → `monthly*seats*12`.
- `deriveResellerPriceFromMargin()` / `deriveMarginPercentFromPrices()`.
- `calculateScenarioAnnualValuesFromPrices()`, `calculateScenario()` → full `UpgradeScenario`.
- `calculateIncentives()` (`:252-389`) — **incentives are pinned to canonical regional SKU
  prices**; they must NOT shift when a partner edits customer/reseller prices. Only seats,
  journey, SKU choice, eligibility, and region affect them.

Incentive rates (`upgrade-matrix.ts:235-242`): CSP Core 3.75%, Strategic Accelerator 3% (4% for
IN/MY/SG per `regional-pricing.ts:61-86`), Growth Accelerator 7.5%, New-Customer 2% (defined,
currently unused). Strategic-accelerator-eligible SKUs and default margins live in
`upgrade-matrix.ts:249-259` / `regional-pricing.ts:88-97`.

> **Invariant to encode as tests:** incentives stay constant under customer/reseller price
> edits; strategic-accelerator rate is resolved from the *original region*, never from a
> currency override.

### 3.4 Locales

Supported (`i18n/config.ts`): `en, da, nl, ms, de, nb, sv, fr` (default `en`).
Detection: `pickLocaleFromAcceptLanguage()` (`i18n/detect.ts`) + Quebec→`fr` rule
(`proxy.ts:resolveQuebecLocale`, the geo lookup is app-side; extract only the predicate).

### 3.5 Upload guardrails

Max size **50 MB**; allowed extensions `csv, xlsx, xls` (`upload.controller.ts:20-21`,
`FileUpload.tsx:14,28-32`). CSV schema, header aliases, and normalizers
(`csv-schema.ts`, `data-parser.ts`, `reseller-csv-parser.ts`). No virus scanning exists today.

---

## 4. Package shape

```
csp-core/                       # new repo OR packages/csp-core in this monorepo
├── package.json
├── tsconfig.json
├── tsup.config.ts              # recommended bundler for a published dual ESM/CJS lib
├── README.md
├── CHANGELOG.md
├── src/
│   ├── index.ts                # barrel (re-exports every public module)
│   ├── skus/                   # starting/ending SKUs, upgrade paths, journey, content
│   ├── pricing/                # regional pricing, scenario calc, margins
│   ├── currencies/             # codes, conversion, symbols, formatting, regional context
│   ├── incentives/             # rates + calculateIncentives
│   ├── locales/                # supported locales, detection predicates, plan-translation keys
│   ├── resources/              # resource link definitions
│   └── uploads/                # guardrail constants + CSV schema + validators
└── test/                       # vitest unit tests mirroring src/
```

> Decide one structure question with the user before scaffolding: **separate repo** (cleanest
> for a public package, own release cadence) **vs. a `packages/csp-core` workspace here** that
> we publish from. Default recommendation: **separate public repo** so the open-source surface
> is decoupled from this private monorepo. Until then, you can prototype it as a workspace.

### Proposed public entry points (subpath exports)

```jsonc
"exports": {
  ".":            "./dist/index.js",          // everything
  "./skus":       "./dist/skus/index.js",
  "./pricing":    "./dist/pricing/index.js",
  "./currencies": "./dist/currencies/index.js",
  "./incentives": "./dist/incentives/index.js",
  "./locales":    "./dist/locales/index.js",
  "./resources":  "./dist/resources/index.js",
  "./uploads":    "./dist/uploads/index.js"
}
```
(Each subpath needs matching `types`/`import`/`require` keys — see template below.)

### package.json template (public, dual-format)

```jsonc
{
  "name": "@<scope>/csp-core",            // CONFIRM scope + name with user before publish
  "version": "0.1.0",
  "description": "Microsoft CSP partner core logic: SKUs, pricing, currencies, incentives, locales, upload guardrails",
  "license": "UNLICENSED",                 // or chosen OSS license — CONFIRM
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "files": ["dist"],
  "sideEffects": false,
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js", "require": "./dist/index.cjs" }
    // + one block per subpath above
  },
  "scripts": {
    "build": "tsup",
    "test": "vitest run",
    "lint": "eslint .",
    "prepublishOnly": "npm run build && npm test"
  },
  "publishConfig": { "access": "public" },
  "engines": { "node": ">=20" },
  "devDependencies": { "tsup": "^8", "typescript": "^5", "vitest": "^2" }
}
```

> **Why `tsup`, not bare `tsc`?** This repo's internal packages use `tsc` because they're
> private workspace packages where ESM-only is fine. For a *published, public* package we want
> guaranteed dual ESM **and** CJS output plus bundled `.d.ts` so any downstream toolchain works.
> `tsup` (esbuild) gives that with one config. `tsc` is an acceptable fallback if you prefer
> zero new deps, but then emit both formats explicitly.

`tsup.config.ts`:
```ts
import { defineConfig } from 'tsup';
export default defineConfig({
  entry: ['src/index.ts', 'src/*/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2022',
});
```

### Dependencies

Keep runtime deps near-zero. CSV parsing currently uses **PapaParse** (CSV) and **ExcelJS**
(xlsx). Decide per module:
- Put pure **schema + validators + normalizers** in the library (no parser dep).
- Either (a) make PapaParse/ExcelJS **peerDependencies** of the `/uploads` entry, or (b) keep
  the actual parse call in the app and have the library only validate already-parsed rows.
  **Recommendation: (b)** — library stays dependency-free and runtime-agnostic.

---

## 5. Public API surface (target)

Design named exports per module. Examples (final names to be confirmed during implementation):

```ts
// @<scope>/csp-core/skus
export { STARTING_SKUS, ENDING_SKUS, getValidUpgradePaths, matchStartingSku, resolveJourney };
export type { EndingSku, StartingSku, ScenarioJourney, UpgradeType };

// @<scope>/csp-core/pricing
export { calculateScenario, calculateScenarioAnnualValuesFromPrices,
         annualizeMonthlyPrice, deriveResellerPriceFromMargin,
         deriveMarginPercentFromPrices, allocateScenarioBaselines,
         convertUsdAmountToRegional };
export type { UpgradeScenario, RegionalPricingContext };

// @<scope>/csp-core/currencies
export { SUPPORTED_CURRENCIES, CONVERSION_RATES, getCurrencySymbol,
         buildRegionalPricingContext, formatCurrency, formatCurrencyCompact };
export type { RegionalCurrencyCode, RegionalPricingCountry };

// @<scope>/csp-core/incentives
export { calculateIncentives, CSP_CORE_RATE, GROWTH_ACCELERATOR_RATE,
         getStrategicAcceleratorRate };

// @<scope>/csp-core/locales
export { SUPPORTED_LOCALES, DEFAULT_LOCALE, localeLabels,
         pickLocaleFromAcceptLanguage, isQuebecLocation, PLAN_DESCRIPTION_KEY,
         PLAN_HIGHLIGHTS_KEYS, isKnownEndingSku };
export type { Locale };

// @<scope>/csp-core/resources
export { RESOURCE_LINKS };

// @<scope>/csp-core/uploads
export { MAX_UPLOAD_BYTES, ALLOWED_UPLOAD_EXTENSIONS, isAllowedUploadFile,
         RENEWAL_CSV_SCHEMA, RESELLER_CSV_SCHEMA, validateCsvHeaders,
         normalizeRow, normalizeRegion, parseCsvMoney, parseCsvDate };
```

---

## 6. Migration plan (how each codebase adopts it)

1. **Build & publish v0.1.0** of `@<scope>/csp-core`.
2. In each consuming repo, `npm install @<scope>/csp-core`.
3. Replace local copies / `@repo/shared` + `@repo/types` imports with the library:
   - `import { calculateScenario } from '@repo/shared'` → `from '@<scope>/csp-core/pricing'`.
   - Delete the now-duplicated source files once imports compile.
4. **In THIS monorepo specifically:** `packages/shared` and `packages/types` become thin
   re-export shims (`export * from '@<scope>/csp-core/...'`) during transition, then are
   deleted once `apps/web` and `apps/api` import the library directly. Keep React/Nest glue
   (FileUpload component, NestJS controller, currency-context, next-intl) in the apps.
5. **Configuration injection:** where a value might differ per consumer or is business-sensitive
   (e.g. conversion rates that change, or pricing you don't want public), expose a setter or
   accept the table as a function argument instead of hard-coding it, so apps can override.

### Parity guarantee

Before deleting any duplicated source, port its **existing unit tests** into the library and
make them pass. The repo already has tests to lift: `rules-engine.test.ts`,
`sku-utils.test.ts`, plus tests under `apps/web/src/lib/__tests__/`. The incentive-pinning and
SG/MY-USD behaviors **must** have regression tests.

---

## 7. Versioning & release

- **SemVer.** Pricing/rate value changes that alter outputs are at least a **minor**; signature
  changes are **major**. Document every numeric change in `CHANGELOG.md`.
- Tag releases; `prepublishOnly` runs build + tests so a broken lib can't publish.
- Consider `changesets` for automated changelog/version PRs if multiple people contribute.

---

## 8. Open questions to resolve with the user before coding

1. **Package name & npm scope** (e.g. `@hsv/csp-core`)? Is the npm org created?
2. **Separate public repo** or `packages/csp-core` workspace published from this monorepo?
3. **License** for the public package (UNLICENSED is contradictory with public npm — pick MIT,
   Apache-2.0, or a proprietary-but-published stance).
4. Confirm the **pricing/incentive tables are OK to expose publicly**, or must they be injected.
5. Uploads: bundle PapaParse/ExcelJS as peer deps, or library validates parsed rows only
   (recommended)?

---

## 9. Quick file index (source of truth for extraction)

| Library module | Pull from |
| --- | --- |
| `skus/` | `packages/shared/src/upgrade-matrix.ts`; `EndingSku`/`StartingSku` in `packages/types/src/index.ts` |
| `pricing/` | `packages/shared/src/regional-pricing.ts`, `rules-engine.ts`, `scenario-allocation.ts`, `seat-range.ts` |
| `currencies/` | `packages/shared/src/regional-pricing.ts`; `apps/web/src/i18n/currency-config.ts`; `apps/web/src/lib/format-utils.ts` |
| `incentives/` | `packages/shared/src/rules-engine.ts` (`calculateIncentives`), `upgrade-matrix.ts` (rate consts) |
| `locales/` | `apps/web/src/i18n/config.ts`, `i18n/detect.ts`, `proxy.ts` (Quebec predicate), `apps/web/src/lib/plan-translations.ts` |
| `resources/` | `apps/web/src/lib/pdf-generator.tsx` (`RESOURCE_LINKS`) |
| `uploads/` | `apps/api/src/upload/upload.controller.ts`, `apps/api/src/subscription-seed/csv-schema.ts`, `apps/web/src/lib/data-parser.ts`, `reseller-csv-parser.ts`, `components/shared/FileUpload.tsx` |
| Tests to port | `rules-engine.test.ts`, `sku-utils.test.ts`, `apps/web/src/lib/__tests__/*` |
</content>
</invoke>
