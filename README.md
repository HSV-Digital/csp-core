# @hsv/csp-core

Microsoft CSP partner core logic — SKUs, pricing, currencies, incentives,
locales, resource links, and upload guardrails — as a single, framework-agnostic
TypeScript package. This is the **single source of truth** for the business logic
that is otherwise copy-pasted across our partner portals, reseller portals, demo
apps, and proposal generators. Fix once → publish → consumers `npm update`.

> **Pure logic only.** No React, Next.js, NestJS, `next-intl`, `multer`, DB
> clients, `process.env`, or network access. Framework glue stays in each app.

> ⚠️ **Public package.** The regional pricing tables, conversion rates, incentive
> rates, and SKU promo prices ship in this package and are publicly downloadable.

## Install

```sh
npm install @hsv/csp-core
```

Requires Node `>=20`. Ships dual ESM + CJS with `.d.ts` types.

## Usage

Import from the root for everything, or from a subpath for a focused surface:

```ts
import { calculateScenario, calculateIncentives } from '@hsv/csp-core/pricing';
import { ENDING_SKUS, getValidUpgradePaths } from '@hsv/csp-core/skus';
import { formatCurrency, buildRegionalPricingContext } from '@hsv/csp-core/currencies';
import { isQuebecLocation, pickLocaleFromAcceptLanguage } from '@hsv/csp-core/locales';
import { MAX_UPLOAD_BYTES, validateResellerRow } from '@hsv/csp-core/uploads';
import { applyFilters, getAvailableOptions } from '@hsv/csp-core/filters';
```

### Subpath entry points

| Entry | Contents |
| --- | --- |
| `@hsv/csp-core` | Everything (convenience superset) |
| `@hsv/csp-core/skus` | Starting/ending SKUs, upgrade paths, pricing matrix |
| `@hsv/csp-core/pricing` | Regional pricing, scenario calc, margins, seat ranges |
| `@hsv/csp-core/currencies` | Codes, conversion, symbols, formatting, regional context |
| `@hsv/csp-core/incentives` | Incentive rates + `calculateIncentives` |
| `@hsv/csp-core/locales` | Supported locales, detection, Quebec predicate, plan-translation keys |
| `@hsv/csp-core/uploads` | Upload guardrails + CSV schemas, normalizers, validators |
| `@hsv/csp-core/filters` | Partner/reseller dashboard filter engine (apply + faceted options) |
| `@hsv/csp-core/gtm` | GTM asset manifest, resource groups & catalog (Copilot Business / Purview / Defender), asset links |

## Design invariants

- **Incentives are pinned to canonical regional SKU prices** — they do not shift
  when a partner edits customer/reseller prices. Only seats, journey, SKU choice,
  eligibility, and region affect them.
- **Malaysia (MY) and Singapore (SG) map to USD by design** — not a bug.
- The strategic-accelerator rate is resolved from the **original region**, never
  from a currency override.
- **Uploads validate already-parsed rows.** The library ships zero parser
  dependencies; apps keep their own PapaParse/ExcelJS parse call and pass the
  resulting `headers` + `rows`.

## Scripts

```sh
npm run build       # tsup → dual ESM/CJS + .d.ts in dist/
npm test            # vitest
npm run typecheck   # tsc --noEmit
```

## License

MIT © HSV Digital
