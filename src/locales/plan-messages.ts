// SKU plan copy as ready-to-consume i18n messages — the library now owns the
// translated strings, not just the key contract in `plan-translations.ts`.
//
// Design:
//   • English is DERIVED from `upgrade-matrix.ts` (the canonical source) using the
//     same key maps as `plan-translations.ts`. There is no hand-written English
//     here, so the English bundle can never drift from the SKU data.
//   • Non-English locales come from `messages/plan-translations-data.ts`, a partial
//     per-locale override extracted from the app. Any key a locale is missing
//     falls back to the derived English.
//
// Consumers (the app) deep-merge `getPlanMessages(locale)` into their next-intl
// messages. Components keep using the existing `proposal.plans.*` /
// `proposal.features.*` / `proposal.capabilities.*` keys (and the `PLAN_*_KEY`
// maps) — only the *source* of the values moved here. Changing plan copy or its
// translations is now a library-only edit.

import { ENDING_SKUS } from '../skus/upgrade-matrix';
import type { Locale } from './config';
// The data file imports only the `PlanMessageOverride` type from this module,
// which is erased at runtime, so there is no value cycle.
import { PLAN_MESSAGE_TRANSLATIONS } from './messages/plan-translations-data';
import {
	PLAN_DESCRIPTION_KEY,
	PLAN_HIGHLIGHTS_KEYS,
	PLAN_ONELINER_KEY,
	PLAN_SOLUTION_CAPABILITIES_KEYS,
	PLAN_TAGLINE_KEY,
} from './plan-translations';

/** The top-level namespaces this library owns inside the app's messages tree. */
export const PLAN_OWNED_NAMESPACES = [
	'proposal.plans',
	'proposal.features',
	'proposal.capabilities',
] as const;

/** Per-plan scalar copy (`proposal.plans.<plan>.*`). */
export interface PlanCopy {
	tagline: string;
	oneLiner: string;
	description: string;
}

/** The `proposal.{plans,features,capabilities}` subtree the library owns. */
export interface PlanMessageSubtree {
	plans: Record<string, PlanCopy>;
	/** `proposal.features.<key>` → highlight text. */
	features: Record<string, string>;
	/** `proposal.capabilities.<key>` → capability text. */
	capabilities: Record<string, string>;
}

/** A partial override for one locale (any missing key falls back to English). */
export type PlanMessageOverride = {
	plans?: Record<string, Partial<PlanCopy>>;
	features?: Record<string, string>;
	capabilities?: Record<string, string>;
};

/** Full messages object, rooted at `proposal`, ready to merge into app messages. */
export interface PlanMessages {
	proposal: PlanMessageSubtree;
}

// `proposal.plans.copilotBusiness.tagline` → ['copilotBusiness', 'tagline'].
function planKeyParts(dottedKey: string): [plan: string, field: keyof PlanCopy] {
	const [, , plan, field] = dottedKey.split('.');
	return [plan, field as keyof PlanCopy];
}

// `proposal.features.webMobileDesktop` → 'webMobileDesktop'.
function leafKey(dottedKey: string): string {
	return dottedKey.slice(dottedKey.lastIndexOf('.') + 1);
}

/**
 * Build the English plan subtree straight from the SKU data + key maps. This is
 * the single derivation point that guarantees English === `upgrade-matrix.ts`.
 */
export function buildEnglishPlanSubtree(): PlanMessageSubtree {
	const plans: Record<string, PlanCopy> = {};
	const features: Record<string, string> = {};
	const capabilities: Record<string, string> = {};

	for (const sku of ENDING_SKUS) {
		const id = sku.id as keyof typeof PLAN_TAGLINE_KEY;

		for (const [dottedKey, value] of [
			[PLAN_TAGLINE_KEY[id], sku.tagline],
			[PLAN_ONELINER_KEY[id], sku.oneLiner],
			[PLAN_DESCRIPTION_KEY[id], sku.description],
		] as const) {
			const [plan, field] = planKeyParts(dottedKey);
			(plans[plan] ??= { tagline: '', oneLiner: '', description: '' })[field] =
				value;
		}

		PLAN_HIGHLIGHTS_KEYS[id].forEach((key, i) => {
			features[leafKey(key)] = sku.planHighlights[i];
		});
		PLAN_SOLUTION_CAPABILITIES_KEYS[id].forEach((key, i) => {
			capabilities[leafKey(key)] = sku.solutionCapabilities[i];
		});
	}

	return { plans, features, capabilities };
}

function mergeSubtree(
	base: PlanMessageSubtree,
	override: PlanMessageOverride | undefined,
): PlanMessageSubtree {
	if (!override) return base;
	const plans: Record<string, PlanCopy> = {};
	for (const [plan, copy] of Object.entries(base.plans)) {
		plans[plan] = { ...copy, ...override.plans?.[plan] };
	}
	return {
		plans,
		features: { ...base.features, ...override.features },
		capabilities: { ...base.capabilities, ...override.capabilities },
	};
}

/**
 * The plan messages for a locale, rooted at `proposal`, with English fallback
 * for any untranslated key. Deep-merge this into the app's next-intl messages.
 *
 * @example
 *   const messages = deepMerge(appMessages, getPlanMessages(locale));
 */
export function getPlanMessages(locale: Locale): PlanMessages {
	const english = buildEnglishPlanSubtree();
	const override =
		locale === 'en' ? undefined : PLAN_MESSAGE_TRANSLATIONS[locale];
	return { proposal: mergeSubtree(english, override) };
}
