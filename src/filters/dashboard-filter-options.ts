/**
 * Fixed dashboard filter option vocabularies.
 *
 * These are the *closed* option sets a dashboard filter can offer — seat
 * ranges, renewal windows, ARR buckets, the Copilot chat-to-paid flag, and the
 * base SKU list. They are stable domain constants, NOT data: the set of valid
 * options never depends on the rows in the database.
 *
 * This is deliberately the only filter concern that belongs in the library.
 * The *dynamic* options (customer names, regions, distributors, TPIDs…) are
 * faceted from the database by each app, and the field→column mapping plus the
 * actual server-side filtering stay app/infra-owned. The library never sees a
 * DB column.
 *
 * Values are kept as the human-readable strings the apps render today, so they
 * can drop in without a label-wiring change. Seat ranges are exposed as plain
 * strings (the `SeatRange` *values*) to avoid coupling consumers to the
 * `SeatRange` enum identity.
 */

/** Seat-count buckets (mirrors the `SeatRange` enum values; see seat-range). */
export const SEAT_RANGE_FILTER_OPTIONS = [
	'1-24',
	'25-49',
	'50-99',
	'100-299',
	'300-499',
	'500-999',
	'1000+',
] as const;

/** Renewal-window buckets. */
export const RENEWAL_WINDOW_FILTER_OPTIONS = [
	'Within 1 month',
	'Within 2 months',
	'Within 3 months',
	'More than 3 months',
	'N/A',
] as const;

/** Current-ARR buckets. */
export const ARR_BUCKET_FILTER_OPTIONS = [
	'<$100,000',
	'$100,000-$200,000',
	'$200,000-$500,000',
	'>$500,000',
] as const;

/** Copilot chat-to-paid flag. */
export const CHAT_TO_PAID_FILTER_OPTIONS = [
	'YES',
	'NO',
	'No information available',
] as const;

/** Base (starting) SKU options offered as a filter. */
export const BASE_SKU_FILTER_OPTIONS = [
	'Business Basic',
	'Business Standard',
	'Business Premium',
] as const;
