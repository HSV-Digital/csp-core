import { describe, expect, it } from 'vitest';
import { ENDING_SKUS } from '../src/skus/upgrade-matrix';
import {
	PLAN_DESCRIPTION_KEY,
	PLAN_HIGHLIGHTS_KEYS,
	PLAN_ONELINER_KEY,
	PLAN_SOLUTION_CAPABILITIES_KEYS,
	PLAN_TAGLINE_KEY,
	isKnownEndingSku,
} from '../src/locales/plan-translations';

// These tests lock the translation key-map to the SKU data: every ending SKU
// must have a key for each localizable field, and the bullet-list key arrays
// must stay the same length as the English source in upgrade-matrix.ts.
describe('plan translation key-map ↔ SKU data parity', () => {
	for (const sku of ENDING_SKUS) {
		const id = sku.id as keyof typeof PLAN_TAGLINE_KEY;
		describe(sku.id, () => {
			it('is a known ending SKU', () => {
				expect(isKnownEndingSku(sku.id)).toBe(true);
			});

			it('has scalar keys for tagline, oneLiner, description', () => {
				expect(PLAN_TAGLINE_KEY[id]).toMatch(/^proposal\.plans\..+\.tagline$/);
				expect(PLAN_ONELINER_KEY[id]).toMatch(/^proposal\.plans\..+\.oneLiner$/);
				expect(PLAN_DESCRIPTION_KEY[id]).toMatch(
					/^proposal\.plans\..+\.description$/,
				);
			});

			it('has one highlight key per English highlight', () => {
				expect(PLAN_HIGHLIGHTS_KEYS[id]).toHaveLength(
					sku.planHighlights.length,
				);
			});

			it('has one capability key per English solution capability', () => {
				expect(PLAN_SOLUTION_CAPABILITIES_KEYS[id]).toHaveLength(
					sku.solutionCapabilities.length,
				);
			});

			it('namespaces capability keys under proposal.capabilities.*', () => {
				for (const key of PLAN_SOLUTION_CAPABILITIES_KEYS[id]) {
					expect(key).toMatch(/^proposal\.capabilities\.[a-zA-Z0-9]+$/);
				}
			});
		});
	}

	it('reuses one key for capability strings that repeat verbatim across SKUs', () => {
		// Build text→key pairs from every SKU and assert no string maps to two keys.
		const textToKey = new Map<string, string>();
		for (const sku of ENDING_SKUS) {
			const keys =
				PLAN_SOLUTION_CAPABILITIES_KEYS[
					sku.id as keyof typeof PLAN_SOLUTION_CAPABILITIES_KEYS
				];
			sku.solutionCapabilities.forEach((text, i) => {
				const key = keys[i];
				const existing = textToKey.get(text);
				if (existing) {
					expect(key).toBe(existing);
				} else {
					textToKey.set(text, key);
				}
			});
		}
	});
});
