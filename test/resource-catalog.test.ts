import { describe, expect, it } from 'vitest';
import {
	RESOURCE_CATALOG,
	getResourceCatalog,
} from '../src/gtm/resource-catalog';
import {
	RESOURCE_GROUPS,
	getResourceGroupsForSkus,
} from '../src/gtm/resource-groups';

const SELL_THROUGH =
	'https://microsoftpartners.microsoft.com/Microsoft-Security-Partners/sell-through-csp/#offers';

describe('resource-groups — SKU → group selection', () => {
	it('maps single-product SKUs to one group', () => {
		expect(getResourceGroupsForSkus(['bs_cb'])).toEqual(['copilot_business']);
		expect(getResourceGroupsForSkus(['bp_defender'])).toEqual(['defender']);
		expect(getResourceGroupsForSkus(['bp_purview'])).toEqual(['purview']);
	});

	it('maps combined SKUs to multiple groups', () => {
		expect(getResourceGroupsForSkus(['bp_cb_purview'])).toEqual([
			'copilot_business',
			'purview',
		]);
		expect(getResourceGroupsForSkus(['bp_defender_purview'])).toEqual([
			'purview',
			'defender',
		]);
	});

	it('returns the union across selected SKUs in canonical order', () => {
		expect(getResourceGroupsForSkus(['bp_defender', 'bs_cb', 'bp_purview'])).toEqual(
			['copilot_business', 'purview', 'defender'],
		);
	});

	it('ignores unknown SKU ids', () => {
		expect(getResourceGroupsForSkus(['nope', 'bs_cb'])).toEqual([
			'copilot_business',
		]);
	});
});

describe('resource-catalog — structure', () => {
	it('has an entry for every group with non-empty link sections', () => {
		for (const group of RESOURCE_GROUPS) {
			const cat = getResourceCatalog(group);
			expect(cat.group).toBe(group);
			expect(cat.label.length).toBeGreaterThan(0);
			expect(cat.linkSections.length).toBeGreaterThan(0);
			cat.linkSections.forEach((s) => expect(s.links.length).toBeGreaterThan(0));
		}
	});

	it('Copilot Business ships a kit and no per-file downloads', () => {
		const cat = RESOURCE_CATALOG.copilot_business;
		expect(cat.downloads).toHaveLength(0);
		expect(cat.kit?.languages.length).toBeGreaterThanOrEqual(10);
		expect(cat.kit?.contents).toContain('Customer pitch deck');
	});

	it('Defender has 3 decks (sell-through URL) + emails 1–7', () => {
		const cat = RESOURCE_CATALOG.defender;
		const decks = cat.downloads.filter((d) => d.category !== 'email');
		const emails = cat.downloads.filter((d) => d.category === 'email');
		expect(decks).toHaveLength(3);
		decks.forEach((d) => expect(d.url).toBe(SELL_THROUGH));
		expect(emails).toHaveLength(7);
		expect(cat.kit).toBeUndefined();
	});

	it('Purview has 3 decks (sell-through URL) + 4 renumbered emails', () => {
		const cat = RESOURCE_CATALOG.purview;
		const decks = cat.downloads.filter((d) => d.category !== 'email');
		const emails = cat.downloads.filter((d) => d.category === 'email');
		expect(decks).toHaveLength(3);
		decks.forEach((d) => expect(d.url).toBe(SELL_THROUGH));
		expect(emails).toHaveLength(4);
		// Renumbered to E-mail 1–4 for the Purview context.
		expect(emails[0].label).toMatch(/^E-mail 1 –/);
		expect(emails[3].label).toMatch(/^E-mail 4 –/);
	});

	it('Defender and Purview email sets are disjoint', () => {
		const d = new Set(
			RESOURCE_CATALOG.defender.downloads
				.filter((x) => x.category === 'email')
				.map((x) => x.fileName),
		);
		const p = RESOURCE_CATALOG.purview.downloads
			.filter((x) => x.category === 'email')
			.map((x) => x.fileName);
		expect(p.some((f) => d.has(f))).toBe(false);
	});
});
