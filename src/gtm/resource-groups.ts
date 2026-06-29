/**
 * Product resource groups.
 *
 * Resources (downloadable GTM collateral + external links) are organized by
 * product family — Copilot Business, Purview, Defender — NOT by ending-SKU. The
 * proposal UI shows whichever groups the selected SKUs surface (the union), so a
 * single product's collateral is defined once instead of repeated per SKU.
 *
 * This module owns the group taxonomy and the SKU → group mapping. The actual
 * per-group asset/link membership is assembled in `resource-catalog.ts`.
 */

export type ResourceGroup = 'copilot_business' | 'purview' | 'defender';

/** Display order of the three groups. */
export const RESOURCE_GROUPS: readonly ResourceGroup[] = [
	'copilot_business',
	'purview',
	'defender',
];

export const RESOURCE_GROUP_LABELS: Record<ResourceGroup, string> = {
	copilot_business: 'Copilot Business',
	purview: 'Purview',
	defender: 'Defender',
};

/**
 * Which product resource groups each ending SKU surfaces, derived from the SKU
 * composition (Copilot Business / Purview / Defender). Combined SKUs surface
 * more than one group.
 */
export const ENDING_SKU_RESOURCE_GROUPS: Record<
	string,
	readonly ResourceGroup[]
> = {
	bs_cb: ['copilot_business'],
	bp_cb: ['copilot_business'],
	bp_cb_purview: ['copilot_business', 'purview'],
	bp_defender: ['defender'],
	bp_purview: ['purview'],
	bp_defender_purview: ['defender', 'purview'],
};

/**
 * Resolve the resource groups to show for a set of selected ending-SKU ids.
 * Returns the union, in canonical {@link RESOURCE_GROUPS} order; unknown ids are
 * ignored.
 */
export function getResourceGroupsForSkus(
	skuIds: Iterable<string>,
): ResourceGroup[] {
	const present = new Set<ResourceGroup>();
	for (const id of skuIds) {
		for (const group of ENDING_SKU_RESOURCE_GROUPS[id] ?? []) {
			present.add(group);
		}
	}
	return RESOURCE_GROUPS.filter((group) => present.has(group));
}
