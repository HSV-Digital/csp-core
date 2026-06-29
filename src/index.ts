// @hsv/csp-core — root barrel. Re-exports every public module.
// Subpath entry points (e.g. `@hsv/csp-core/pricing`) are available for
// tree-shaking-friendly imports; this barrel is the convenience superset.

export * from './types';
export * from './skus';
export * from './pricing';
export * from './currencies/format-utils';
export * from './locales';
export * from './uploads';
export * from './filters';
export * from './gtm';

// Incentive helpers (rates + calculateIncentives) are surfaced via ./pricing
// and ./skus; the convenience named-rate constants live at the /incentives
// subpath to avoid a duplicate re-export here.
