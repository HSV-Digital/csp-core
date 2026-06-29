import { describe, expect, it } from 'vitest';
import {
	ADOPTION_COPILOT,
	ADOPTION_DEFENDER,
	ADOPTION_PURVIEW_BOTTOM,
	ADOPTION_PURVIEW_INTERACTIVE_GUIDES,
	ADOPTION_PURVIEW_TOP,
	COPILOT_BUSINESS_AGENTS_LINK,
	COPILOT_BUSINESS_LINKS,
	GTM_KIT_CONTENTS,
	GTM_KIT_LANGUAGES,
	READY_TO_USE_CAMPAIGN_LINKS,
	SALES_ENABLEMENT_PDFS,
	SALES_ENABLEMENT_PDF_BASE_URL,
	TECH_READINESS_COPILOT,
	TECH_READINESS_DEFENDER,
	TECH_READINESS_PURVIEW,
	buildSalesEnablementPdfUrl,
	type ExternalLink,
} from '../src/gtm/asset-links';
import { ENDING_SKU_BY_ID } from '../src/skus/upgrade-matrix';

const ALL_LINK_GROUPS: Record<string, readonly ExternalLink[]> = {
	COPILOT_BUSINESS_LINKS,
	GTM_KIT_LANGUAGES,
	TECH_READINESS_COPILOT,
	TECH_READINESS_PURVIEW,
	TECH_READINESS_DEFENDER,
	ADOPTION_COPILOT,
	ADOPTION_PURVIEW_INTERACTIVE_GUIDES,
	ADOPTION_PURVIEW_BOTTOM,
	ADOPTION_DEFENDER,
	READY_TO_USE_CAMPAIGN_LINKS,
};

function assertValidLink(link: ExternalLink): void {
	expect(link.label.trim().length).toBeGreaterThan(0);
	// Must be an absolute http(s) URL that actually parses.
	expect(() => new URL(link.url)).not.toThrow();
	expect(link.url).toMatch(/^https?:\/\//);
}

describe('asset-links — every external link is well-formed', () => {
	for (const [name, group] of Object.entries(ALL_LINK_GROUPS)) {
		it(`${name}: non-empty group with valid links`, () => {
			expect(group.length).toBeGreaterThan(0);
			group.forEach(assertValidLink);
		});
	}

	it('singleton links are valid', () => {
		assertValidLink(COPILOT_BUSINESS_AGENTS_LINK);
		assertValidLink(ADOPTION_PURVIEW_TOP);
	});
});

describe('asset-links — Copilot Business set the user asked for', () => {
	it('has Business Case Builder and the envisioning tool', () => {
		const labels = COPILOT_BUSINESS_LINKS.map((l) => l.label);
		expect(labels).toContain('Business Case Builder');
		expect(labels).toContain('Copilot and Chat envisioning tool');
	});

	it('has the Building Agents pitch deck', () => {
		expect(COPILOT_BUSINESS_AGENTS_LINK.label).toBe(
			'Building Agents with Microsoft Pitch deck',
		);
	});

	it('ships the GTM kit in multiple languages and lists its contents', () => {
		expect(GTM_KIT_LANGUAGES.length).toBeGreaterThanOrEqual(10);
		expect(GTM_KIT_LANGUAGES[0].label).toBe('English');
		expect(GTM_KIT_CONTENTS).toContain('Customer pitch deck');
	});

	it('has the two ready-to-use campaign links', () => {
		expect(READY_TO_USE_CAMPAIGN_LINKS).toHaveLength(2);
		READY_TO_USE_CAMPAIGN_LINKS.forEach((l) =>
			expect(l.url).toMatch(/^https:\/\/aka\.ms\//),
		);
	});
});

describe('asset-links — sales enablement PDFs', () => {
	it('covers every ending SKU', () => {
		for (const id of ENDING_SKU_BY_ID.keys()) {
			expect(SALES_ENABLEMENT_PDFS[id]).toBeDefined();
			expect(SALES_ENABLEMENT_PDFS[id].fileName).toMatch(/\.pdf$/);
		}
	});

	it('encodes file names when composing the URL', () => {
		const url = buildSalesEnablementPdfUrl(
			SALES_ENABLEMENT_PDF_BASE_URL,
			'Business Premium + Defender Suite for Business Premium.pdf',
		);
		expect(url).toContain('%20');
		expect(url).not.toContain(' ');
		expect(() => new URL(url)).not.toThrow();
	});

	it('does not double up slashes when base has a trailing slash', () => {
		const url = buildSalesEnablementPdfUrl('https://x.test/base/', 'a b.pdf');
		expect(url).toBe('https://x.test/base/a%20b.pdf');
	});
});
