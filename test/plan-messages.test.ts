import { describe, expect, it } from 'vitest';
import { locales } from '../src/locales/config';
import {
	buildEnglishPlanSubtree,
	getPlanMessages,
	PLAN_OWNED_NAMESPACES,
} from '../src/locales/plan-messages';
import {
	PLAN_DESCRIPTION_KEY,
	PLAN_HIGHLIGHTS_KEYS,
	PLAN_ONELINER_KEY,
	PLAN_SOLUTION_CAPABILITIES_KEYS,
	PLAN_TAGLINE_KEY,
} from '../src/locales/plan-translations';
import { ENDING_SKUS } from '../src/skus/upgrade-matrix';

const leaf = (k: string) => k.slice(k.lastIndexOf('.') + 1);
const planName = (k: string) => k.split('.')[2];

describe('plan messages ↔ key contract parity', () => {
	const english = buildEnglishPlanSubtree();

	it('owns exactly the proposal.{plans,features,capabilities} namespaces', () => {
		expect(PLAN_OWNED_NAMESPACES).toEqual([
			'proposal.plans',
			'proposal.features',
			'proposal.capabilities',
		]);
	});

	it('derives English directly from upgrade-matrix.ts', () => {
		for (const sku of ENDING_SKUS) {
			const id = sku.id as keyof typeof PLAN_TAGLINE_KEY;
			const plan = english.plans[planName(PLAN_TAGLINE_KEY[id])];
			expect(plan.tagline).toBe(sku.tagline);
			expect(plan.oneLiner).toBe(sku.oneLiner);
			expect(plan.description).toBe(sku.description);
			PLAN_HIGHLIGHTS_KEYS[id].forEach((key, i) => {
				expect(english.features[leaf(key)]).toBe(sku.planHighlights[i]);
			});
			PLAN_SOLUTION_CAPABILITIES_KEYS[id].forEach((key, i) => {
				expect(english.capabilities[leaf(key)]).toBe(
					sku.solutionCapabilities[i],
				);
			});
		}
	});

	for (const locale of locales) {
		it(`resolves every contract key for "${locale}" (English fallback allowed)`, () => {
			const { proposal } = getPlanMessages(locale);
			for (const sku of ENDING_SKUS) {
				const id = sku.id as keyof typeof PLAN_TAGLINE_KEY;
				const plan = proposal.plans[planName(PLAN_TAGLINE_KEY[id])];
				expect(plan.tagline).toBeTruthy();
				expect(plan.oneLiner).toBeTruthy();
				expect(plan.description).toBeTruthy();
				expect(PLAN_DESCRIPTION_KEY[id]).toBeDefined();
				expect(PLAN_ONELINER_KEY[id]).toBeDefined();
				for (const key of PLAN_HIGHLIGHTS_KEYS[id]) {
					expect(proposal.features[leaf(key)]).toBeTruthy();
				}
				for (const key of PLAN_SOLUTION_CAPABILITIES_KEYS[id]) {
					expect(proposal.capabilities[leaf(key)]).toBeTruthy();
				}
			}
		});
	}

	// Every non-English locale now carries real translations for all owned keys —
	// nothing should fall back to the English string. This locks the data file so
	// a dropped/forgotten translation fails CI instead of silently showing English.
	const nonEnglish = locales.filter((l) => l !== 'en');
	for (const locale of nonEnglish) {
		it(`fully translates every owned key for "${locale}" (no English fallback)`, () => {
			const en = getPlanMessages('en').proposal;
			const loc = getPlanMessages(locale).proposal;
			for (const [plan, copy] of Object.entries(en.plans)) {
				for (const field of ['tagline', 'oneLiner', 'description'] as const) {
					expect(
						loc.plans[plan][field],
						`${locale} plans.${plan}.${field}`,
					).not.toBe(copy[field]);
				}
			}
			for (const key of Object.keys(en.features)) {
				expect(loc.features[key], `${locale} features.${key}`).not.toBe(
					en.features[key],
				);
			}
			for (const key of Object.keys(en.capabilities)) {
				expect(loc.capabilities[key], `${locale} capabilities.${key}`).not.toBe(
					en.capabilities[key],
				);
			}
		});
	}
});
