/**
 * Reseller upload business guardrails — the editable single source of truth for
 * the limits and allow-lists the apps enforce when ingesting reseller / renewal
 * uploads.
 *
 * Pure rules only. File reading, the multer interceptor, and the
 * `BadRequestException` wiring stay in each app; the app imports these constants
 * and predicates so the numbers (seat cap, allowed SKUs, size limit) can be
 * changed here once instead of in three mappers and two controllers.
 *
 * Extracted verbatim from pupp-ms-csp-partner:
 *   - `apps/api/src/upload/column-mappers/{renewal-partner,renewal-microsoft,custom}.mapper.ts`
 *   - `apps/api/src/upload/column-mappers/subscription-name.ts`
 *   - `apps/api/src/reseller-subscription-enrichment/reseller-subscription-enrichment.{controller,mapper}.ts`
 */

/**
 * Maximum accepted reseller-enrichment upload size: 10 MB.
 *
 * Note: this is intentionally smaller than the generic
 * {@link MAX_UPLOAD_BYTES} (50 MB) used by the renewal-seed uploads.
 */
export const RESELLER_MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * Hard cap on seats / licenses accepted from an upload. Counts above this are
 * clamped down to this value; counts at or below zero are dropped.
 */
export const MAX_LICENSES_COUNT = 300;

/**
 * Parse and clamp a raw seat / license cell to the accepted range.
 * Returns `undefined` for empty, non-numeric, or non-positive values, and
 * clamps anything above {@link MAX_LICENSES_COUNT} down to the cap.
 *
 * Mirrors `parseSeats` in the api column mappers exactly.
 */
export function parseLicensesCount(value: string | undefined): number | undefined {
	if (!value) return undefined;
	const parsed = parseInt(value, 10);
	if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
	return Math.min(parsed, MAX_LICENSES_COUNT);
}

/**
 * Keywords a non-empty subscription / SKU name must contain (case-insensitive)
 * to be accepted. This is the upload-time allow-list of valid SKU names.
 */
export const ALLOWED_SUBSCRIPTION_KEYWORDS: readonly string[] = [
	'business basic',
	'business standard',
	'business premium',
];

/**
 * Lenient variant: empty subscription names are allowed. When provided, the
 * name must contain one of {@link ALLOWED_SUBSCRIPTION_KEYWORDS}.
 */
export function isAllowedSubscriptionName(value: string | undefined): boolean {
	if (!value) return true;
	const normalized = value.trim().toLowerCase();
	if (normalized.length === 0) return true;
	return ALLOWED_SUBSCRIPTION_KEYWORDS.some((keyword) =>
		normalized.includes(keyword),
	);
}

/**
 * Strict variant for sources where the subscription name is required (Renewal).
 * Empty / missing values fail; non-empty values must contain one of
 * {@link ALLOWED_SUBSCRIPTION_KEYWORDS}.
 */
export function isRequiredAllowedSubscriptionName(
	value: string | undefined,
): boolean {
	if (!value) return false;
	const normalized = value.trim().toLowerCase();
	if (normalized.length === 0) return false;
	return ALLOWED_SUBSCRIPTION_KEYWORDS.some((keyword) =>
		normalized.includes(keyword),
	);
}

export const ALLOWED_SUBSCRIPTION_NAME_ERROR =
	'Subscription Name must contain "Business Basic", "Business Standard", or "Business Premium"';

/**
 * Seat ceiling above which an ASPX-inserted reseller row is hidden from the
 * dashboard. Kept separate from {@link MAX_LICENSES_COUNT} (the upload clamp)
 * so the two can be retuned independently, even though both default to 300.
 */
export const ASPX_VISIBILITY_MAX_SEATS = 300;

/** Dominant SKU groups accepted for ASPX-inserted reseller rows. */
export const ALLOWED_DOMINANT_SKU_GROUPS: readonly string[] = ['BP', 'BS', 'BB'];

/** Minimal shape needed to evaluate {@link isAspxDashboardVisible}. */
export interface AspxVisibilityInput {
	copilotEligibleM365Seats: number | null;
	dominantSkuGroup?: string | null;
}

/**
 * Visibility rule for an ASPX-inserted reseller row:
 *   - hidden if Copilot Eligible M365 Seats > {@link ASPX_VISIBILITY_MAX_SEATS} (300)
 *   - hidden if Dominant SKU Group is set and not one of {@link ALLOWED_DOMINANT_SKU_GROUPS}
 *   - otherwise visible
 *
 * Only applied on insert. ASPX enrichment of an existing row never flips
 * visibility; a hidden row only becomes visible once a Renewal upload sets
 * subscriptionName + licensesCount.
 */
export function isAspxDashboardVisible(row: AspxVisibilityInput): boolean {
	if (
		row.copilotEligibleM365Seats !== null &&
		row.copilotEligibleM365Seats > ASPX_VISIBILITY_MAX_SEATS
	) {
		return false;
	}
	if (row.dominantSkuGroup) {
		const normalized = row.dominantSkuGroup.trim().toUpperCase();
		if (!ALLOWED_DOMINANT_SKU_GROUPS.includes(normalized)) {
			return false;
		}
	}
	return true;
}
