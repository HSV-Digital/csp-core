/**
 * Resource catalog — the grouped view of GTM collateral.
 *
 * Combines `gtm-manifest` (downloadable files) and `asset-links` (external
 * links) into the three product groups defined in `resource-groups.ts`:
 * Copilot Business, Purview, Defender. The proposal UI renders whichever groups
 * the selected SKUs surface (see {@link getResourceGroupsForSkus}); per-SKU
 * Sales Guidance PDFs (`SALES_ENABLEMENT_PDFS`) are shown separately, keyed by
 * the selected SKU.
 *
 * Pure data only — no React / framework deps.
 */

import {
	GTM_MANIFEST,
	SECURITY_EMAIL_CAMPAIGN,
	type GtmAssetEntry,
} from './gtm-manifest';
import {
	ADOPTION_COPILOT,
	ADOPTION_DEFENDER,
	ADOPTION_PURVIEW_BOTTOM,
	ADOPTION_PURVIEW_INTERACTIVE_GUIDES,
	ADOPTION_PURVIEW_TOP,
	COPILOT_BUSINESS_AGENTS_LINK,
	COPILOT_BUSINESS_LINKS,
	DEFENDER_EMAIL_FILES,
	GTM_KIT_CONTENTS,
	GTM_KIT_LANGUAGES,
	PURVIEW_EMAIL_LABEL_OVERRIDES,
	TECH_READINESS_COPILOT,
	TECH_READINESS_DEFENDER,
	TECH_READINESS_PURVIEW,
	type ExternalLink,
} from './asset-links';
import { RESOURCE_GROUP_LABELS, type ResourceGroup } from './resource-groups';

/** A titled group of external links within a resource group. */
export interface ResourceLinkSection {
	title: string;
	links: readonly ExternalLink[];
}

/** Language-selectable launch kit (Copilot Business). */
export interface GtmKit {
	/** Per-language download of the launch kit zip. */
	languages: readonly ExternalLink[];
	/** Human-readable list of what the kit contains. */
	contents: readonly string[];
}

export interface ResourceGroupCatalog {
	group: ResourceGroup;
	label: string;
	/** Launch kit bundle, when the group ships one instead of per-file downloads. */
	kit?: GtmKit;
	/** Individual downloadable / linked assets (decks, flyers, emails). */
	downloads: readonly GtmAssetEntry[];
	/** Grouped external link sections. */
	linkSections: readonly ResourceLinkSection[];
}

/** Non-email assets (decks/flyers) for a scenario; these already carry URLs. */
function scenarioDecks(skuId: string): GtmAssetEntry[] {
	return (GTM_MANIFEST[skuId]?.assets ?? []).filter(
		(asset) => asset.category !== 'email',
	);
}

const DEFENDER_EMAILS: GtmAssetEntry[] = SECURITY_EMAIL_CAMPAIGN.filter((email) =>
	DEFENDER_EMAIL_FILES.has(email.fileName),
);

const PURVIEW_EMAILS: GtmAssetEntry[] = SECURITY_EMAIL_CAMPAIGN.filter(
	(email) => email.fileName in PURVIEW_EMAIL_LABEL_OVERRIDES,
).map((email) => ({
	...email,
	label: PURVIEW_EMAIL_LABEL_OVERRIDES[email.fileName],
}));

export const RESOURCE_CATALOG: Record<ResourceGroup, ResourceGroupCatalog> = {
	copilot_business: {
		group: 'copilot_business',
		label: RESOURCE_GROUP_LABELS.copilot_business,
		// No per-file downloads — the launch kit bundles them all.
		kit: { languages: GTM_KIT_LANGUAGES, contents: GTM_KIT_CONTENTS },
		downloads: [],
		linkSections: [
			{
				title: 'Copilot Business',
				links: [...COPILOT_BUSINESS_LINKS, COPILOT_BUSINESS_AGENTS_LINK],
			},
			{ title: 'Technical readiness', links: TECH_READINESS_COPILOT },
			{ title: 'Adoption resources', links: ADOPTION_COPILOT },
		],
	},

	purview: {
		group: 'purview',
		label: RESOURCE_GROUP_LABELS.purview,
		downloads: [...scenarioDecks('bp_purview'), ...PURVIEW_EMAILS],
		linkSections: [
			{ title: 'Technical readiness', links: TECH_READINESS_PURVIEW },
			{
				title: 'Adoption resources',
				links: [ADOPTION_PURVIEW_TOP, ...ADOPTION_PURVIEW_BOTTOM],
			},
			{
				title: 'Interactive guides',
				links: ADOPTION_PURVIEW_INTERACTIVE_GUIDES,
			},
		],
	},

	defender: {
		group: 'defender',
		label: RESOURCE_GROUP_LABELS.defender,
		downloads: [...scenarioDecks('bp_defender'), ...DEFENDER_EMAILS],
		linkSections: [
			{ title: 'Technical readiness', links: TECH_READINESS_DEFENDER },
			{ title: 'Adoption resources', links: ADOPTION_DEFENDER },
		],
	},
};

/** The catalog for a single group. */
export function getResourceCatalog(group: ResourceGroup): ResourceGroupCatalog {
	return RESOURCE_CATALOG[group];
}
