# Changelog

All notable changes to `@hsv/csp-core` are documented here. This project adheres
to [Semantic Versioning](https://semver.org/). Per the release policy, any change
to a pricing, conversion, or incentive **value** that alters outputs is at least a
**minor** bump; signature changes are **major**.

## [Unreleased]

### Added

- Initial extraction of the Microsoft CSP partner core logic from the
  `pupp-ms-csp-partner` monorepo into a standalone, framework-agnostic package.
- Subpath entry points: `skus`, `pricing`, `currencies`, `incentives`, `locales`,
  `uploads`, `filters`, `gtm`.
- `uploads`: pure guardrail constants (`MAX_UPLOAD_BYTES`,
  `ALLOWED_UPLOAD_EXTENSIONS`), renewal + reseller CSV schemas, header alias maps,
  normalizers, and row validators (no parser dependency — apps pass parsed rows).
- `uploads`: reseller upload business guardrails (`RESELLER_MAX_FILE_BYTES`,
  `MAX_LICENSES_COUNT` + `parseLicensesCount`, subscription-name allow-list, and
  `isAspxDashboardVisible`) as the single editable source for the seat cap, valid
  SKU names, and ASPX visibility rules.
- `gtm`: asset link catalog (`asset-links`) pulled out of the web app's hardcoded
  `AssetsLeftColumn.tsx` — Copilot Business links (Business Case Builder,
  envisioning tool, GTM launch kit per language, Building Agents deck), technical
  readiness, adoption/implementation, ready-to-use campaign, and sales-enablement
  PDFs (per ending-SKU, with `buildSalesEnablementPdfUrl`). Pure data, no React;
  external URLs absolute, own blob assets stored as relative file names.
- `gtm`: product resource groups (`resource-groups`) — Copilot Business / Purview
  / Defender taxonomy, the ending-SKU → group mapping, and
  `getResourceGroupsForSkus()` (union of groups for the selected SKUs). Resources
  are now organized by product family rather than per SKU.
- `gtm`: Defender (emails 1–7) and Purview (emails 8–11) campaign templates now
  carry direct blob `url`s (`defender-resources` / `purview-resources` folders),
  so the catalog links each email instead of resolving it on disk.
- `gtm`: grouped `resource-catalog` (`RESOURCE_CATALOG`) combining the manifest
  downloads and asset links into the three groups — Copilot Business ships the
  language-selectable launch kit (no per-file downloads); Defender (emails 1–7)
  and Purview (emails 8–11, renumbered) ship decks (sell-through URL) + their
  campaigns. Per-SKU Sales Guidance PDFs stay keyed by SKU.
- `gtm`: `GtmAssetEntry.url` optional field — when set, the app links directly
  instead of resolving the file; Defender/Purview pitch deck, flyer, and partner
  deck point to the Microsoft sell-through-CSP offers page.
- `locales`: pure `isQuebecLocation` predicate split out from the app-side geo-IP
  lookup.
- `locales`: extended the plan translation key-map to cover all five localizable
  SKU fields — added `PLAN_TAGLINE_KEY`, `PLAN_ONELINER_KEY`, and
  `PLAN_SOLUTION_CAPABILITIES_KEYS` (new `proposal.capabilities.*` namespace)
  alongside the existing description/highlights maps. English in
  `upgrade-matrix.ts` stays canonical; translated strings remain in the app.
- `locales`: **the library now owns the SKU/plan translated strings**, not just
  the key contract. New `getPlanMessages(locale)` returns the
  `proposal.{plans,features,capabilities}` subtree ready to deep-merge into the
  app's next-intl messages; English is derived from `upgrade-matrix.ts` (never
  drifts) and the 7 other locales live in `locales/messages/plan-translations-data.ts`
  with per-key English fallback. Also exports `buildEnglishPlanSubtree`,
  `PLAN_OWNED_NAMESPACES`, and the `PlanMessages`/`PlanMessageOverride` types.
  Taglines, one-liners, and solution capabilities — previously English-only — are
  now translated for all 8 locales. Changing plan copy or its translation is now a
  library-only edit; the app no longer hand-maintains these keys in `messages/*.json`.
