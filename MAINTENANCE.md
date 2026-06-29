# Maintaining `@hsv/csp-core`

This is the **single source of truth** for SKUs, prices, incentives, currencies,
plan copy **and its translations**, upload rules, GTM assets, and dashboard
filters. When you change something here and republish, the main app
(`pupp-ms-csp-partner`) picks it up — you do **not** edit the app for any of the
data below.

Every section follows the same shape:

> **1. To do X → edit these file(s) → here is the exact code change.**

At the bottom there is a **"Ship your change"** checklist you run after *any* edit.

---

## 0. Golden rules (read once)

- **English plan text is canonical and lives in `src/skus/upgrade-matrix.ts`.**
  The English i18n bundle is *derived* from it automatically — you never type
  English twice.
- **Translations live in `src/locales/messages/plan-translations-data.ts`** (7
  locales: `da, nl, ms, de, nb, sv, fr`). English (`en`) is never stored there.
- **The tests are your safety net.** `npm test` fails if a SKU is missing a
  price, a translation key, or a translated string. If you forget a step below,
  a test tells you exactly what.
- **Anything that changes a price/rate value is at least a _minor_ version bump**
  (see `CHANGELOG.md`).

---

## 1. SKUs — `src/skus/upgrade-matrix.ts`

This is the highest-impact file. Adding one ending SKU touches **six** places
because a SKU isn't just a name — it has a price from every starting point, a
valid upgrade path, an incentive flag, GTM resources, and localized copy.

### 1A. Add a new **ending** SKU (the upgrade target)

Worked example: adding **"Business Premium + Copilot Business + Defender"** with
id `bp_cb_defender`.

**Step 1 — Add the SKU object to `ENDING_SKUS`** (`src/skus/upgrade-matrix.ts`).
Fill in all fields; the text fields here are the **English / canonical** copy.

```ts
export const ENDING_SKUS: EndingSku[] = [
  // ...existing SKUs...
  {
    id: 'bp_cb_defender',
    name: 'Business Premium + Copilot Business + Defender Suite',
    upgradeType: UPGRADE_TYPE.SECURITY,        // AI or SECURITY
    listPrice: 45,
    promoPrice: 39,
    tagline: 'Unlock Secure AI with Threat Protection',
    oneLiner: 'combine AI productivity with comprehensive threat defense',
    description: 'AI productivity plus layered threat protection in one plan.',
    planHighlights: [                           // bullet list — English
      'Everything in Business Premium and Copilot Business',
      'Comprehensive XDR threat protection',
    ],
    solutionCapabilities: [                     // bullet list — English
      'AI built into apps people use every day such as Word, PowerPoint, Excel, Teams, and Outlook',
      'Comprehensive XDR with layered threat protection across devices, email, identities, and apps',
    ],
  },
];
```

**Step 2 — Make it a valid upgrade from each starting SKU** in
`VALID_UPGRADE_PATHS`. Add the new id to every starting SKU it should be
offered from (skip the ones where it shouldn't appear):

```ts
export const VALID_UPGRADE_PATHS: Record<string, string[]> = {
  bb:    [/* ...existing..., */ 'bp_cb_defender'],
  bs:    [/* ...existing..., */ 'bp_cb_defender'],
  bp:    [/* ...existing..., */ 'bp_cb_defender'],
  other: [/* ...existing..., */ 'bp_cb_defender'],
};
```

**Step 3 — Give it a price from each starting SKU** in `UPGRADE_PRICING_MATRIX`.
Add the new id to *every* starting row. Use `null` where the upgrade is not
offered/priced:

```ts
export const UPGRADE_PRICING_MATRIX: Record<string, Record<string, number | null>> = {
  bb:    { /* ...existing..., */ bp_cb_defender: 39.0 },
  bs:    { /* ...existing..., */ bp_cb_defender: 32.5 },
  bp:    { /* ...existing..., */ bp_cb_defender: 23.0 },
  other: { /* ...existing..., */ bp_cb_defender: 45.0 },
};
```

**Step 4 — (If it earns the incentive) add it to `STRATEGIC_ACCELERATOR_SKU_IDS`:**

```ts
export const STRATEGIC_ACCELERATOR_SKU_IDS: ReadonlySet<string> = new Set([
  // ...existing...,
  'bp_cb_defender',
]);
```

**Step 5 — Map its GTM resources** in `src/gtm/resource-groups.ts` so the right
asset kits show up:

```ts
export const ENDING_SKU_RESOURCE_GROUPS: Record<string, readonly ResourceGroup[]> = {
  // ...existing...,
  bp_cb_defender: ['copilot_business', 'defender'],
};
```

**Step 6 — Wire up its translation keys** in
`src/locales/plan-translations.ts`. First add the id to the union type, then add
one entry per map. The bullet arrays must be the **same length** as the English
arrays in Step 1, and capability keys go under `proposal.capabilities.*`:

```ts
type EndingSkuId =
  | 'bs_cb' | 'bp_cb' | 'bp_cb_purview' | 'bp_defender'
  | 'bp_purview' | 'bp_defender_purview'
  | 'bp_cb_defender';                                   // ← new

export const PLAN_TAGLINE_KEY: Record<EndingSkuId, string> = {
  // ...existing...,
  bp_cb_defender: 'proposal.plans.businessCopilotDefender.tagline',
};
export const PLAN_ONELINER_KEY:     Record<EndingSkuId, string> = { /* ...same pattern... */ };
export const PLAN_DESCRIPTION_KEY:  Record<EndingSkuId, string> = { /* ...same pattern... */ };

export const PLAN_HIGHLIGHTS_KEYS: Record<EndingSkuId, string[]> = {
  // ...existing...,
  bp_cb_defender: [
    'proposal.features.everythingBusinessStandardCopilot',  // reuse if text is identical to an existing key
    'proposal.features.comprehensiveXdr',
  ],
};
export const PLAN_SOLUTION_CAPABILITIES_KEYS: Record<EndingSkuId, string[]> = {
  // ...existing...,
  bp_cb_defender: [
    'proposal.capabilities.aiBuiltIntoApps',                // reuse the existing key for the same sentence
    'proposal.capabilities.comprehensiveXdrLayered',
  ],
};
```

> **Reuse rule:** if a highlight/capability sentence is **identical** to one that
> already exists on another SKU, reuse the same key. A test enforces "one key per
> verbatim string." Only invent a new key for genuinely new text.

**Step 7 — Add the translations** in
`src/locales/messages/plan-translations-data.ts`. English is auto-derived, so you
only add the **7 non-English** locales. You need:
  - `plans.<planName>.tagline / oneLiner / description` for the new plan, and
  - any **new** `features.*` / `capabilities.*` key you introduced in Step 6
    (reused keys are already translated).

```ts
export const PLAN_MESSAGE_TRANSLATIONS: Partial<Record<Locale, PlanMessageOverride>> = {
  da: {
    plans: {
      // ...existing plans...,
      businessCopilotDefender: {
        tagline: 'Frigør sikker AI med trusselsbeskyttelse',
        oneLiner: 'kombinér AI-produktivitet med omfattende trusselsforsvar',
        description: 'AI-produktivitet plus lagdelt trusselsbeskyttelse i én plan.',
      },
    },
    // only add keys that are NEW; reused keys already exist above
  },
  // ...repeat for nl, ms, de, nb, sv, fr...
};
```

**Step 8 — Verify.** Run `npm test`. The parity tests will tell you if you
missed a price, a key, or a translation. Then follow **"Ship your change."**

> ✅ Checklist for one ending SKU: `ENDING_SKUS` · `VALID_UPGRADE_PATHS` ·
> `UPGRADE_PRICING_MATRIX` · `STRATEGIC_ACCELERATOR_SKU_IDS` (if eligible) ·
> `ENDING_SKU_RESOURCE_GROUPS` · `plan-translations.ts` (5 maps + union) ·
> `plan-translations-data.ts` (7 locales).

### 1B. Add a new **starting** SKU (what the customer is on today)

Starting SKUs have no copy/translations — just id, name, price. Example: adding
`bp_legacy`.

```ts
// 1) src/skus/upgrade-matrix.ts — add to STARTING_SKUS
export const STARTING_SKUS: StartingSku[] = [
  // ...existing...,
  { id: 'bp_legacy', name: 'Business Premium (Legacy)', monthlyPrice: 20.0 },
];

// 2) Add its valid upgrade targets in VALID_UPGRADE_PATHS
export const VALID_UPGRADE_PATHS: Record<string, string[]> = {
  // ...existing...,
  bp_legacy: ['bp_cb', 'bp_defender', 'bp_purview'],
};

// 3) Add its pricing row in UPGRADE_PRICING_MATRIX (one entry per ending id it can upgrade to)
export const UPGRADE_PRICING_MATRIX: Record<string, Record<string, number | null>> = {
  // ...existing...,
  bp_legacy: { bp_cb: 12.0, bp_defender: 12.0, bp_purview: 12.0 },
};
```

`STARTING_SKU_BY_ID` rebuilds itself from `STARTING_SKUS` — nothing to do there.

### 1C. Update a SKU price

- **Plan list/promo price:** edit `listPrice` / `promoPrice` on the SKU in
  `ENDING_SKUS`.
- **Upgrade (delta) price from a starting SKU:** edit the number in
  `UPGRADE_PRICING_MATRIX[startingId][endingId]`.
- **Starting SKU monthly price:** edit `monthlyPrice` in `STARTING_SKUS`.

> Price changes alter outputs → bump at least the **minor** version and note it in
> `CHANGELOG.md`.

### 1D. Delete a SKU

Remove it from **every** place listed in 1A (or 1B). The tests fail loudly if you
leave a dangling reference (e.g. a pricing column with no SKU, or a key map entry
with no translation), so let `npm test` guide the cleanup.

---

## 2. Plan text & translations (no new SKU)

Use this when you only want to **reword** copy or **fix a translation**.

### 2A. Change the English wording of a tagline / one-liner / description / bullet

Edit the string in `src/skus/upgrade-matrix.ts`. That's it for English — the
English i18n bundle is derived from this file, so it updates automatically.

```ts
// before
description: 'AI productivity plus layered threat protection in one plan.',
// after
description: 'AI productivity with enterprise-grade threat protection.',
```

> If a **translation** for that string already existed, it now technically refers
> to the old English. Update the matching locale string in Step 2B so they stay in
> sync.

### 2B. Change/fix a translation (e.g. the French description)

Edit the value in `src/locales/messages/plan-translations-data.ts`:

```ts
fr: {
  plans: {
    copilotBusiness: {
      description: "Nouvelle traduction française ici.",
    },
  },
},
```

Nothing else to touch — the app reads it on next publish.

### 2C. Add a **new bullet** to an existing SKU's highlights or capabilities

A bullet list must stay the same length across three files, so add in all three:

```ts
// 1) src/skus/upgrade-matrix.ts — add the English bullet to the array
planHighlights: [
  /* ...existing..., */
  'New highlight sentence',
],

// 2) src/locales/plan-translations.ts — add a key in the SAME position
bp_cb_purview: [
  /* ...existing..., */
  'proposal.features.newHighlightKey',
],

// 3) src/locales/messages/plan-translations-data.ts — add the key for all 7 locales
da: { features: { /* ...existing..., */ newHighlightKey: 'Ny tekst' } },
// ...nl, ms, de, nb, sv, fr...
```

(Removing a bullet is the reverse — delete from all three, same index.)

---

## 3. Incentives & rates — `src/skus/upgrade-matrix.ts`

All incentive rates live in one object (re-exported via `@hsv/csp-core/incentives`):

```ts
export const INCENTIVE_RATES = {
  cspCore: 0.0375,
  strategicAccelerator: 0.03,
  growthAccelerator: 0.075,
  totalRate: 0.1425,        // keep this = sum of the parts that apply
} as const;

export const NEW_CUSTOMER_INCENTIVE_RATE = 0.02;
```

To change a rate, edit the number here. The named constants
(`CSP_CORE_RATE`, `STRATEGIC_ACCELERATOR_RATE`, …) and all incentive math derive
from this object — **don't** hardcode rates elsewhere. Rate changes are a
**minor** bump.

To change **which** SKUs earn the Strategic Accelerator, edit
`STRATEGIC_ACCELERATOR_SKU_IDS` (ending SKUs) or
`STRATEGIC_ACCELERATOR_STARTING_SKU_ID` (current leg).

---

## 4. Currencies & regional pricing — `src/pricing/regional-pricing.ts`

Re-exported via `@hsv/csp-core/currencies`.

- **Add a currency:** add the code to `SUPPORTED_CURRENCIES`, give it a row in
  `CONVERSION_RATES` (USD→currency rate), and ensure `getCurrencySymbol` /
  `getCurrencyLocale` cover it.
- **Update an FX rate:** edit the value in `CONVERSION_RATES` (minor bump —
  changes outputs).
- **Map a region/country to a currency:** edit `COUNTRY_BY_REGION_NORMALIZED`.
- **Default margins:** `DEFAULT_CURRENT_SKU_MARGIN_PERCENT` and
  `DEFAULT_TARGET_SKU_MARGIN_PERCENT_BY_ENDING_SKU_ID` (add a row here when you add
  an ending SKU if it needs a non-default target margin).

---

## 5. Upload rules — `src/uploads/`

The upload module has **two layers**, both owned here so the app
(`pupp-ms-csp-partner`) never re-implements upload policy — it just calls these
functions and runs the DB writes they describe.

| Layer | Files | What it owns |
|---|---|---|
| **Guardrails** (constants + per-row validators) | `guardrails.ts`, `reseller-guardrails.ts`, `renewal-csv-schema.ts`, `reseller-csv-schema.ts` | size/type limits, seat cap, allowed SKU names, CSV header aliases, single-row validation |
| **Merge engine** (multi-file orchestration) | `subscription-sources.ts`, `subscription-merge.ts` | which file is base vs enriches, the create/enrich/ambiguous decision, fill-empty vs overwrite field ownership, batch pairing, dashboard visibility |

> **App consumption:** the merge engine is re-exported through the
> `@repo/shared/subscription-merge` **subpath** (not the `@repo/shared` barrel).
> The app's `dedup-config.ts`, `source-detector.ts`, `upload.types.ts` are thin
> shims that re-export from it, and `processors/subscription.processor.ts` calls
> the pure functions and does only Drizzle reads/writes. **You never edit the
> app for any rule below** — except adding a brand-new source's column *mapper*
> (§5F), which is raw-header glue that stays app-side.

Each merge function is **pure**: it takes already-fetched DB rows and returns a
plain decision / updates / insert-values object. Update builders **omit**
`updatedAt` (the app stamps it); insert builders **omit** `id` / `orgId` /
`source` / `createdBy` (the app supplies them). Keep that contract when editing.

---

### 5A. File guardrails (size / allowed types) — `guardrails.ts`

Edit the constant, ship. Example — raise the size cap to 100 MB:

```ts
export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
```

Add an accepted file extension (keep `ALLOWED_UPLOAD_EXTENSIONS` and
`UPLOAD_ACCEPT_ATTRIBUTE` in sync — a test enforces it):

```ts
export const ALLOWED_UPLOAD_EXTENSIONS: readonly string[] = ['csv', 'xlsx', 'xls', 'tsv'];
export const UPLOAD_ACCEPT_ATTRIBUTE = '.csv,.xlsx,.xls,.tsv';
```

---

### 5B. Reseller row guardrails — `reseller-guardrails.ts`

- **Seat cap (upload clamp):** `MAX_LICENSES_COUNT`. `parseLicensesCount` clamps
  anything above it and drops ≤ 0.
- **">300 not visible" threshold:** `ASPX_VISIBILITY_MAX_SEATS` (kept separate
  from the clamp so the two retune independently).
- **Reseller file size:** `RESELLER_MAX_FILE_BYTES`.

```ts
export const MAX_LICENSES_COUNT = 500;          // was 300 — raises the clamp
export const ASPX_VISIBILITY_MAX_SEATS = 500;   // raise the hide-above threshold too
```

**Add/remove an allowed subscription-name keyword** (the valid-SKU allow-list):

```ts
export const ALLOWED_SUBSCRIPTION_KEYWORDS: readonly string[] = [
  'business basic',
  'business standard',
  'business premium',
  'business premium plus',   // ← new accepted name fragment (lower-case)
];
```

If you add one, also extend the human-readable error so messages stay truthful:

```ts
export const ALLOWED_SUBSCRIPTION_NAME_ERROR =
  'Subscription Name must contain "Business Basic", "Business Standard", "Business Premium", or "Business Premium Plus"';
```

**Allowed dominant SKU groups for ASPX visibility:** `ALLOWED_DOMINANT_SKU_GROUPS`
(e.g. add `'E3'`). The visibility predicate `isAspxDashboardVisible` reads both
this and `ASPX_VISIBILITY_MAX_SEATS` — no other edit needed.

---

### 5C. Add a CSV column alias — `reseller-csv-schema.ts` / `renewal-csv-schema.ts`

The reseller parser maps **lower-cased header → field** via `RESELLER_COLUMN_MAP`.
To accept a new spelling of an existing column, add an alias:

```ts
export const RESELLER_COLUMN_MAP: Record<string, keyof ResellerCsvRow> = {
  // ...existing...,
  'seat count': 'licenseCount',      // ← new header alias for an existing field
  'm365 sku':   'subscriptionName',
};
```

To add a **new** column: add the field to `ResellerCsvRow`, a `DISPLAY_NAMES`
entry, alias(es) in `RESELLER_COLUMN_MAP`, mark it in `RESELLER_REQUIRED_COLUMNS`
if mandatory, and validate it in `validateResellerRow`. For the renewal CSV the
equivalent is a new `findHeaderIndex([...aliases])` entry in
`resolveRenewalsHeaderIndexes`.

---

### 5D. Change which source can create a base row vs only enrich — `subscription-sources.ts`

The declarative `SUBSCRIPTION_DEDUP` config is the "base vs enrich" policy. Each
source says how to find the customer/partner/subscription and whether it may
create a brand-new `external_subscriptions` row.

```ts
export const SUBSCRIPTION_DEDUP: Record<UploadSourceType, SubscriptionDedupRule> = {
  // ...existing...,
  CUSTOM: {
    customer: ['accountName'],
    partner: [],
    subscription: ['subscriptionName'],
    canCreate: false,   // ← make CUSTOM enrich-only: it can no longer seed new rows
  },
};
```

- `subscription: []` makes a source **CLAS-style** (no subscription identity →
  enriches *all* customer+partner matches; `decideSubscriptionAction` branches on
  this).
- `canCreate: false` + no match → the row is skipped (never inserted).

The sibling configs `PARTNER_DEDUP` / `DISTRIBUTOR_DEDUP` / `CUSTOMER_DEDUP`
follow the same shape for the master tables.

---

### 5E. Add a brand-new upload source — `subscription-sources.ts` (+ one app mapper)

Worked example: a new `RESELLER_PORTAL` export.

**Step 1 — Extend the union and add a header signature** (order matters: first
matching signature wins, so put more-specific signatures before `CUSTOM`):

```ts
export type UploadSourceType =
  | 'RENEWAL_MICROSOFT' | 'RENEWAL_PARTNER'
  | 'CLAS_MICROSOFT' | 'CLAS_PARTNER'
  | 'CUSTOM'
  | 'RESELLER_PORTAL';                       // ← new

export const SOURCE_SIGNATURES: SourceSignature[] = [
  // ...existing specific signatures...,
  {
    sourceType: 'RESELLER_PORTAL',
    requiredColumns: ['Reseller Account', 'Customer Name', 'SKU', 'Seats'],
  },
  // keep CUSTOM last — it is the loosest signature
];
```

**Step 2 — Add its dedup rules** in all four configs (`SUBSCRIPTION_DEDUP`,
`PARTNER_DEDUP`, `DISTRIBUTOR_DEDUP`, `CUSTOMER_DEDUP`). TypeScript forces you to
— `Record<UploadSourceType, …>` won't compile until every config has the key.

```ts
// SUBSCRIPTION_DEDUP
RESELLER_PORTAL: {
  customer: ['accountName'],
  partner: ['partnerName'],
  subscription: ['subscriptionName'],
  canCreate: true,
},
```

**Step 3 — Map provenance** if it isn't already covered by
`sourceTypeToUploadSource` (it currently buckets MICROSOFT/PARTNER/else→csv). Add
a branch only if the new source needs a distinct `UploadSource` tag.

**Step 4 — Add the column mapper (app-side glue).** Raw-header → `MappedRow`
mapping lives in `apps/api/src/upload/column-mappers/`. Create
`reseller-portal.mapper.ts` (copy an existing one), then register it in
`column-mappers/index.ts`. This is the *only* app edit — the mapper is file-shape
glue, while all merge policy stayed in the library.

---

### 5F. Change field ownership: fill-empty vs overwrite — `subscription-merge.ts`

This is "which file enriches which fields." Three builders encode it:

- `buildClasEnrichUpdates` — **fill-empty only** (CLAS never overwrites).
- `buildRenewalEnrichUpdates` — fill-empty for identity columns, **always
  refreshes** `licensesCount` / `subscriptionEndDate`, flips visibility.
- `buildRenewalOverwriteUpdates` — renewal **owns** subscriptionName / seats /
  endDate / partner ids and overwrites them.

To make a renewal also enrich a new column `segment` (fill-empty), add one line:

```ts
export function buildRenewalEnrichUpdates(row, record) {
  const updates: Record<string, unknown> = {};
  // ...existing...,
  if (row.segment && !record.segment) updates.segment = row.segment;   // ← new field, fill-empty
  // ...visibility flip stays at the end...
  return updates;
}
```

To make a field **overwrite instead of fill-empty**, drop the `&& !record.x`
guard:

```ts
// fill-empty (only when missing):
if (row.countryName && !record.countryName) updates.countryName = row.countryName;
// overwrite (always when provided):
if (row.countryName) updates.countryName = row.countryName;
```

Remember to add the field to `MappedRow` (in `subscription-sources.ts`) first, or
TypeScript flags `row.segment`. Do **not** add `updatedAt` here — the app does.

---

### 5G. Visibility, backfill, and batch pairing — `subscription-merge.ts`

- **"Becomes visible once it has SKU + seats":** `shouldBecomeVisibleAfterRenewal`
  — the single predicate both renewal builders call. Change the rule here once.
- **CLAS insert visibility (hidden iff both org-size bounds > 300):**
  `resolveClasInsertVisibility`. To retune, edit the `300` bounds (consider
  keeping it in step with `ASPX_VISIBILITY_MAX_SEATS`).
- **Columns carried onto a new row from siblings:** `CLAS_BACKFILL_COLUMNS`
  (single-row insert) and `RENEWAL_BATCH_INSERT_CARRYOVER_COLUMNS` (batch). Add a
  column name to the array to have it propagate; remove it to stop.
- **Same-customer add-vs-enrich pairing:** `planRenewalPartnerBatch` (ordinal
  pairing: overwrite pairs, insert extras with carryover, soft-delete leftovers).
  Edit here to change how a multi-row renewal reconciles against existing rows.

After any merge-engine edit, add/adjust a case in
`test/subscription-merge.test.ts` and run `npm test` — the parity tests cover the
decision branches, the builders, and the pairing plan.

---

## 6. GTM assets — `src/gtm/`

### How it fits together (read first)

The proposal "Assets" panel is assembled in **`resource-catalog.ts`**
(`RESOURCE_CATALOG`), but you almost never edit that file. It just *references*
named arrays that live in **`asset-links.ts`** (external links) and
**`gtm-manifest.ts`** (downloadable files). So to add a link to one of the UI
sections, you **add one `{ label, url }` entry to the right array** — it flows
into the catalog automatically.

Every section is **split by product** — Copilot Business, Purview, Defender — and
the app shows the ones whose product the selected SKUs map to (via
`ENDING_SKU_RESOURCE_GROUPS`, §1A Step 5). So pick the array for the product the
resource belongs to.

**Which UI section → which export → which file:**

| UI section | Export to edit (per product) | File |
|---|---|---|
| **Explore Sales Guidance** | `SALES_ENABLEMENT_PDFS` (keyed by SKU id) | `asset-links.ts` |
| **Download additional GTM resources** | `GTM_MANIFEST[skuId].assets` (decks/flyers) and Copilot launch kit `GTM_KIT_LANGUAGES` | `gtm-manifest.ts` / `asset-links.ts` |
| **Explore resources to improve technical readiness** | `TECH_READINESS_COPILOT` / `TECH_READINESS_PURVIEW` / `TECH_READINESS_DEFENDER` | `asset-links.ts` |
| **Additional implementation and adoption resources** | `ADOPTION_COPILOT` / `ADOPTION_PURVIEW_*` / `ADOPTION_DEFENDER` | `asset-links.ts` |
| **Execute Ready to Use Campaign** | `READY_TO_USE_CAMPAIGN_LINKS` (Copilot) · `SECURITY_EMAIL_CAMPAIGN` (Defender/Purview emails) | `asset-links.ts` / `gtm-manifest.ts` |

Every external link is the same shape: `{ label: string; url: string }`.

---

### 6A. Explore Sales Guidance (per-SKU PDF)

These are your own blob-hosted PDFs, one per ending SKU. Edit
`SALES_ENABLEMENT_PDFS` in `asset-links.ts` — `fileName` is **relative** (the app
prepends the blob base URL):

```ts
export const SALES_ENABLEMENT_PDFS: Record<string, SalesEnablementPdf> = {
  // ...existing...,
  bp_cb_defender: {
    label: 'Business Premium + Copilot Business + Defender',
    fileName: 'Business Premium + Copilot Business + Defender Suite.pdf',
  },
};
```

> Add an entry here whenever you add a new ending SKU that has a sales-guidance
> PDF. The key is the SKU id.

---

### 6B. Explore resources to improve technical readiness

Add a link to the array for the relevant product. Example — a new Defender
readiness link in `asset-links.ts`:

```ts
export const TECH_READINESS_DEFENDER: readonly ExternalLink[] = [
  // ...existing...,
  {
    label: 'Defender for Business deployment guide',
    url: 'https://learn.microsoft.com/en-us/defender-business/mdb-setup-configuration',
  },
];
```

(Use `TECH_READINESS_COPILOT` or `TECH_READINESS_PURVIEW` for those products.)
Nothing else to change — `resource-catalog.ts` already renders these under the
"Technical readiness" section.

---

### 6C. Additional implementation and adoption resources

Same pattern — add to the product's adoption array in `asset-links.ts`:

```ts
export const ADOPTION_COPILOT: readonly ExternalLink[] = [
  // ...existing...,
  {
    label: 'Copilot adoption playbook',
    url: 'https://adoption.microsoft.com/en-us/copilot/',
  },
];
```

Purview has three arrays that render together — pick the right one:
`ADOPTION_PURVIEW_TOP` (single headline link), `ADOPTION_PURVIEW_INTERACTIVE_GUIDES`
(the "Interactive guides" list), or `ADOPTION_PURVIEW_BOTTOM` (extra links).
Defender uses `ADOPTION_DEFENDER`.

---

### 6D. Execute Ready to Use Campaign

**Copilot campaign links** — add to `READY_TO_USE_CAMPAIGN_LINKS` in
`asset-links.ts`:

```ts
export const READY_TO_USE_CAMPAIGN_LINKS: readonly ExternalLink[] = [
  // ...existing...,
  { label: 'New seasonal campaign', url: 'https://aka.ms/CopilotBusinessSMB_NewCampaign' },
];
```

**Security email campaign (Defender / Purview)** — these are `.oft` email files in
`SECURITY_EMAIL_CAMPAIGN` (`gtm-manifest.ts`). To add one:

```ts
// 1) gtm-manifest.ts — add the email entry (give it a direct blob url)
export const SECURITY_EMAIL_CAMPAIGN: GtmAssetEntry[] = [
  // ...existing...,
  {
    label: 'E-mail 8 – New Defender campaign',
    fileName: 'E-mail_8_New Defender campaign.oft',
    category: 'email',
    url: defenderEmailUrl('E-mail_8_New Defender campaign.oft'),
  },
];

// 2) asset-links.ts — tell the catalog which campaign it belongs to.
//    Defender emails: add the file name to DEFENDER_EMAIL_FILES.
//    Purview emails:  add the file name + its renumbered label to
//                     PURVIEW_EMAIL_LABEL_OVERRIDES instead.
export const DEFENDER_EMAIL_FILES: ReadonlySet<string> = new Set([
  // ...existing...,
  'E-mail_8_New Defender campaign.oft',
]);
```

---

### 6E. Download additional GTM resources (decks, flyers, launch kit)

These are downloadable **files**, not external links.

- **Per-SKU decks/flyers/social** → add to that SKU's `assets` array in
  `GTM_MANIFEST` (`gtm-manifest.ts`). `fileName` must match the file on disk under
  its `folderName`:

  ```ts
  bs_cb: {
    folderName: 'Copilot Business and Business Standard',
    label: 'Copilot Business + Business Standard',
    assets: [
      // ...existing...,
      { label: 'Objection Handling Guide', fileName: 'Objection handling.pptx', category: 'deck' },
    ],
  },
  ```
  `category` is one of `'deck' | 'email' | 'flyer' | 'social' | 'slider'`. Add an
  `url` field instead of relying on `fileName` if it should link out directly.

- **Copilot launch-kit language** → add to `GTM_KIT_LANGUAGES` in `asset-links.ts`
  (`{ label: '<language>', url: '<zip url>' }`); to change *what the kit contains*,
  edit `GTM_KIT_CONTENTS`.

---

### 6F. A brand-new resource group (beyond copilot / purview / defender)

Only if you need a fourth product category:

1. In `resource-groups.ts`: add it to the `ResourceGroup` type, the
   `RESOURCE_GROUPS` array, and `RESOURCE_GROUP_LABELS`; map the relevant SKU ids
   to it in `ENDING_SKU_RESOURCE_GROUPS`.
2. In `resource-catalog.ts`: add a `RESOURCE_CATALOG` entry for the new group with
   its `downloads` and `linkSections` (reference new arrays you add in
   `asset-links.ts`).

---

## 7. Dashboard filters — `src/filters/dashboard-filter-options.ts`

Edit the option arrays directly: `SEAT_RANGE_FILTER_OPTIONS`,
`RENEWAL_WINDOW_FILTER_OPTIONS`, `ARR_BUCKET_FILTER_OPTIONS`,
`CHAT_TO_PAID_FILTER_OPTIONS`, `BASE_SKU_FILTER_OPTIONS`. Each entry is a
`{ label, value }`-style option consumed by the dashboard.

---

## 8. Ship your change (run after **every** edit)

From the library root (`/Users/samarth/Desktop/library-pupp`):

```bash
npm run typecheck      # types line up
npm test               # parity tests: prices, keys, translations all present
npm run build          # compile dist/
npm version patch --no-git-tag-version   # or `minor` for any price/rate change
npm pack               # produces hsv-csp-core-<version>.tgz
```

Then make the app use the new build (`pupp-ms-csp-partner`):

1. Point the dependency at the new tarball in **both**
   `packages/shared/package.json` **and** `packages/types/package.json`:
   ```jsonc
   "@hsv/csp-core": "file:../../../library-pupp/hsv-csp-core-<version>.tgz"
   ```
2. Reinstall and rebuild shared:
   ```bash
   cd /Users/samarth/Desktop/pupp-ms-csp-partner
   npm install
   npm run build --workspace=packages/shared
   ```

That's it — the app now shows your new/updated SKUs, prices, and translations.
No edits inside `apps/web` are needed for any of the data above; plan copy is
merged automatically in `apps/web/src/i18n/request.ts` via `getPlanMessages`.

> **When published to npm instead of a tarball:** replace the `file:` reference
> with the version range (e.g. `"^0.3.0"`) and `npm install`.

---

## Quick reference — "I want to…"

| Task | File(s) to edit |
|---|---|
| Add an ending SKU | `skus/upgrade-matrix.ts` (4 spots) · `gtm/resource-groups.ts` · `locales/plan-translations.ts` · `locales/messages/plan-translations-data.ts` |
| Add a starting SKU | `skus/upgrade-matrix.ts` (`STARTING_SKUS`, `VALID_UPGRADE_PATHS`, `UPGRADE_PRICING_MATRIX`) |
| Change a price | `skus/upgrade-matrix.ts` (`ENDING_SKUS` or `UPGRADE_PRICING_MATRIX` or `STARTING_SKUS`) |
| Reword English copy | `skus/upgrade-matrix.ts` |
| Fix a translation | `locales/messages/plan-translations-data.ts` |
| Add/remove a bullet | `upgrade-matrix.ts` + `plan-translations.ts` + `plan-translations-data.ts` (same index) |
| Change an incentive rate | `skus/upgrade-matrix.ts` (`INCENTIVE_RATES`) |
| Add a currency / FX rate | `pricing/regional-pricing.ts` |
| Upload size / allowed types | `uploads/guardrails.ts` (§5A) |
| Seat cap / ">300 hidden" / allowed SKU names | `uploads/reseller-guardrails.ts` (§5B) |
| CSV column aliases | `uploads/reseller-csv-schema.ts` / `renewal-csv-schema.ts` (§5C) |
| Base-vs-enrich / canCreate per source | `uploads/subscription-sources.ts` → `SUBSCRIPTION_DEDUP` (§5D) |
| Add a new upload source | `uploads/subscription-sources.ts` + one app mapper (§5E) |
| Which file enriches which fields (fill-empty vs overwrite) | `uploads/subscription-merge.ts` (§5F) |
| Visibility / backfill / batch pairing | `uploads/subscription-merge.ts` (§5G) |
| GTM link (sales guidance / readiness / adoption / campaign) | `gtm/asset-links.ts` — see §6 table for the exact array |
| GTM download (deck / flyer / launch kit) | `gtm/gtm-manifest.ts` (`GTM_MANIFEST`) / `asset-links.ts` (`GTM_KIT_LANGUAGES`) |
| Dashboard filter options | `filters/dashboard-filter-options.ts` |
</content>
