/**
 * The subscription merge engine: how rows from different upload files combine
 * onto one `external_subscriptions` record — which file is the base, which only
 * enriches (fill-empty) vs overwrites, how same-customer rows pair up, and when
 * a hidden row becomes dashboard-visible.
 *
 * Pure: every function takes already-fetched DB candidates and returns a plain
 * decision / updates / insert-values object. The app owns the Drizzle reads and
 * writes; it never re-implements the policy. To change how enrichment behaves,
 * edit a function here — the app picks it up unchanged.
 *
 * Update builders deliberately omit `updatedAt`; the caller stamps
 * `{ ...updates, updatedAt: new Date() }` at write time. Insert-value builders
 * omit `id` / `orgId` / `source` / `createdBy`; the caller supplies those.
 *
 * Extracted verbatim from
 * `apps/api/src/upload/processors/subscription.processor.ts`.
 */

import type {
	ExistingSubscriptionRecord,
	MappedRow,
	SubscriptionDedupRule,
} from './subscription-sources';

// ─────────────────────────────────────────────────────────────────────
//  Normalization + identity helpers
// ─────────────────────────────────────────────────────────────────────

/**
 * Strips common Microsoft product prefixes so that names from different
 * source files resolve to the same canonical form.
 *
 *   "O365 - M365 Business Basic"   → "business basic"
 *   "Microsoft 365 Business Basic" → "business basic"
 *   "M365 Business Basic"          → "business basic"
 */
export function normalizeSubscriptionName(
	value: string | undefined,
): string | null {
	if (!value) return null;
	let name = value.trim().toLowerCase();
	const prefixes = ['o365 - ', 'microsoft 365 ', 'm365 ', 'office 365 '];

	let stripped = true;
	while (stripped) {
		stripped = false;
		for (const prefix of prefixes) {
			if (name.startsWith(prefix)) {
				name = name.slice(prefix.length);
				stripped = true;
				break;
			}
		}
	}
	return name || null;
}

/** Treat null, undefined, and empty string as "no value". */
export function hasUploadValue(v: unknown): v is string {
	return typeof v === 'string' && v.trim().length > 0;
}

/**
 * Checks whether the partner identity from an incoming row is "compatible"
 * with an existing DB record.
 *
 * Rules (applied per identifier type — globalId, oneId, name):
 *  1. Both sides have a non-null value AND values match  → same partner
 *  2. Both sides have a non-null value AND values differ → different partner
 *  3. Either side is null/empty                          → unknown for this type
 *
 * Overall result:
 *  - If ANY type says "same partner"      → compatible (enrich)
 *  - If ANY type says "different partner"
 *    AND no type says "same partner"       → NOT compatible (new record)
 *  - If ALL types are "unknown"            → compatible (fallback to customer
 *    & other common fields — can't tell)
 */
export function partnersAreCompatible(
	row: MappedRow,
	record: ExistingSubscriptionRecord,
): boolean {
	let anySame = false;
	let anyDifferent = false;

	// globalId
	if (hasUploadValue(row.partnerGlobalId) && hasUploadValue(record.partnerGlobalId)) {
		if (row.partnerGlobalId === record.partnerGlobalId) anySame = true;
		else anyDifferent = true;
	}

	// oneId
	if (hasUploadValue(row.mpnId) && hasUploadValue(record.mpnId)) {
		if (row.mpnId === record.mpnId) anySame = true;
		else anyDifferent = true;
	}

	// name (case-insensitive)
	if (hasUploadValue(row.partnerName) && hasUploadValue(record.partnerName)) {
		if (
			row.partnerName!.trim().toLowerCase() ===
			record.partnerName.trim().toLowerCase()
		)
			anySame = true;
		else anyDifferent = true;
	}

	// If any identifier positively matched → same partner
	if (anySame) return true;

	// If any identifier positively mismatched (and none matched) → different
	if (anyDifferent) return false;

	// All identifier comparisons were skipped because one or both sides
	// were null → we simply can't tell. Fallback: treat as compatible
	// and rely on customer + subscription name match to avoid duplicates.
	return true;
}

// ─────────────────────────────────────────────────────────────────────
//  The match → create | enrich | ambiguous decision
// ─────────────────────────────────────────────────────────────────────

/**
 * Outcome of {@link decideSubscriptionAction}. The app executes the chosen
 * branch with DB writes:
 *  - `enrich-clas`   → apply {@link buildClasEnrichUpdates} to every target
 *  - `enrich-renewal`→ apply {@link buildRenewalEnrichUpdates} to the target
 *  - `create`        → insert via {@link buildSubscriptionInsertValues}
 *  - `ambiguous`     → record the row as flagged; do not write
 *  - `skip`          → no match and the source may not create; do nothing
 */
export type SubscriptionDecision =
	| { kind: 'enrich-clas'; targets: ExistingSubscriptionRecord[] }
	| { kind: 'enrich-renewal'; target: ExistingSubscriptionRecord }
	| { kind: 'create'; isClas: boolean }
	| { kind: 'ambiguous'; candidateIds: string[]; detail: string }
	| { kind: 'skip' };

/**
 * Given an incoming row, the DB candidates already fetched by customer + orgId,
 * and the source's dedup rule, decides whether to create, enrich, or flag.
 *
 * Mirrors the JS-side narrowing (steps 2–4) of `processSubscription` exactly.
 * The customer-level candidate fetch (step 1) stays in the app because it is a
 * SQL query; this function operates only on the fetched candidates.
 */
export function decideSubscriptionAction(
	row: MappedRow,
	candidates: ExistingSubscriptionRecord[],
	rule: SubscriptionDedupRule,
): SubscriptionDecision {
	const isClas = rule.subscription.length === 0;

	if (isClas) {
		// CLAS: no subscription identity → match customer + partner only
		const matches = candidates.filter((r) => partnersAreCompatible(row, r));
		if (matches.length > 0) {
			return { kind: 'enrich-clas', targets: matches };
		}
		if (!rule.canCreate) return { kind: 'skip' };
		return { kind: 'create', isClas: true };
	}

	// Non-CLAS: match by normalized subscription name + partner
	const incomingNormalized = normalizeSubscriptionName(row.subscriptionName);
	const partnerCompatible = candidates.filter((r) =>
		partnersAreCompatible(row, r),
	);

	let matches = incomingNormalized
		? partnerCompatible.filter(
				(r) =>
					normalizeSubscriptionName(r.subscriptionName as string | undefined) ===
					incomingNormalized,
			)
		: [];

	// Fallback: a renewal lands on top of a CLAS-only stub (no subscription
	// name yet) → claim the stub so the renewal enriches it instead of
	// creating a duplicate row.
	if (matches.length === 0) {
		matches = partnerCompatible.filter((r) => !hasUploadValue(r.subscriptionName));
	}

	if (matches.length === 0) {
		if (!rule.canCreate) return { kind: 'skip' };
		return { kind: 'create', isClas: false };
	}

	if (matches.length === 1) {
		return { kind: 'enrich-renewal', target: matches[0] };
	}

	return {
		kind: 'ambiguous',
		candidateIds: matches.map((r) => r.id),
		detail: `Multiple subscriptions match for "${row.accountName}" - "${row.subscriptionName}"`,
	};
}

// ─────────────────────────────────────────────────────────────────────
//  Field-level enrichment / overwrite builders
// ─────────────────────────────────────────────────────────────────────

/**
 * CLAS enrichment — pure fill-empty-only. Returns the columns to update;
 * never overwrites a field the record already has. `updatedAt` is added by the
 * caller.
 */
export function buildClasEnrichUpdates(
	row: MappedRow,
	record: ExistingSubscriptionRecord,
): Record<string, unknown> {
	const updates: Record<string, unknown> = {};

	if (row.copilotFit && !record.copilotFit) updates.copilotFit = row.copilotFit;
	if (row.copilotIntent && !record.copilotIntent)
		updates.copilotIntent = row.copilotIntent;
	if (row.copilotCluster && !record.copilotCluster)
		updates.copilotCluster = row.copilotCluster;
	if (row.mwCspAnnualRenewal && !record.mwCspAnnualRenewal)
		updates.mwCspAnnualRenewal = row.mwCspAnnualRenewal;
	if (row.mwPaidSeatRange && !record.mwPaidSeatRange)
		updates.mwPaidSeatRange = row.mwPaidSeatRange;
	if (row.hasTransactedProduct && !record.hasTransactedProduct)
		updates.hasTransactedProduct = row.hasTransactedProduct;
	if (row.hasCompete && !record.hasCompete) updates.hasCompete = row.hasCompete;
	if (row.tenantIds && !record.tenantIds) updates.tenantIds = row.tenantIds;
	if (row.licensesCount !== undefined && !record.licensesCount)
		updates.licensesCount = row.licensesCount;
	if (row.subscriptionEndDate && !record.subscriptionEndDate)
		updates.subscriptionEndDate = row.subscriptionEndDate;
	if (row.distributorName && !record.distributorName)
		updates.distributorName = row.distributorName;
	if (row.partnerName && !record.partnerName)
		updates.partnerName = row.partnerName;
	if (row.partnerGlobalId && !record.partnerGlobalId)
		updates.partnerGlobalId = row.partnerGlobalId;
	if (row.mpnId && !record.mpnId) updates.mpnId = row.mpnId;
	if (row.customerTpid && !record.customerTpid)
		updates.customerTpid = row.customerTpid;
	if (row.countryName && !record.countryName)
		updates.countryName = row.countryName;

	return updates;
}

/**
 * Determines whether a currently-hidden record should flip to visible after a
 * renewal touch: it becomes visible once it has both a subscription name and a
 * license count. Returns `true` only on the hidden→visible transition.
 */
export function shouldBecomeVisibleAfterRenewal(
	record: ExistingSubscriptionRecord,
	finalSubscriptionName: unknown,
	finalLicensesCount: unknown,
): boolean {
	return (
		!record.dashboardVisible &&
		hasUploadValue(finalSubscriptionName) &&
		finalLicensesCount != null
	);
}

/**
 * Renewal enrichment — fill-empty for identity/attribute columns, but always
 * refreshes `licensesCount` / `subscriptionEndDate`, and flips visibility once
 * the row has a subscription name + license count. `updatedAt` added by caller.
 */
export function buildRenewalEnrichUpdates(
	row: MappedRow,
	record: ExistingSubscriptionRecord,
): Record<string, unknown> {
	const updates: Record<string, unknown> = {};

	if (row.distributorName && !record.distributorName)
		updates.distributorName = row.distributorName;
	if (row.distributorId && !record.distributorId)
		updates.distributorId = row.distributorId;
	if (row.partnerName && !record.partnerName)
		updates.partnerName = row.partnerName;
	if (row.partnerGlobalId && !record.partnerGlobalId)
		updates.partnerGlobalId = row.partnerGlobalId;
	if (row.mpnId && !record.mpnId) updates.mpnId = row.mpnId;
	if (row.customerTpid && !record.customerTpid)
		updates.customerTpid = row.customerTpid;
	if (row.countryName && !record.countryName)
		updates.countryName = row.countryName;
	if (row.type && !record.type) updates.type = row.type;
	if (row.subscriptionName && !hasUploadValue(record.subscriptionName))
		updates.subscriptionName = row.subscriptionName;
	if (row.licensesCount !== undefined) updates.licensesCount = row.licensesCount;
	if (row.subscriptionEndDate)
		updates.subscriptionEndDate = row.subscriptionEndDate;

	// Visibility: a CLAS-big-org or ASPX-hidden row becomes visible once it
	// has both a subscription name and a license count.
	const finalSubscriptionName =
		(updates.subscriptionName as unknown) ?? record.subscriptionName;
	const finalLicensesCount =
		(updates.licensesCount as unknown) ?? record.licensesCount;
	if (
		shouldBecomeVisibleAfterRenewal(
			record,
			finalSubscriptionName,
			finalLicensesCount,
		)
	) {
		updates.dashboardVisible = true;
	}

	return updates;
}

/**
 * Renewal overwrite — the renewal owns subscriptionName / licensesCount /
 * endDate / partner ids and overwrites them when present. Same visibility flip.
 * Used by the per-customer batch pairing path. `updatedAt` added by caller.
 */
export function buildRenewalOverwriteUpdates(
	row: MappedRow,
	record: ExistingSubscriptionRecord,
): Record<string, unknown> {
	const updates: Record<string, unknown> = {};

	if (hasUploadValue(row.subscriptionName)) {
		updates.subscriptionName = row.subscriptionName;
	}
	if (row.licensesCount !== undefined && row.licensesCount !== null) {
		updates.licensesCount = row.licensesCount;
	}
	if (row.subscriptionEndDate) {
		updates.subscriptionEndDate = row.subscriptionEndDate;
	}
	if (hasUploadValue(row.partnerGlobalId)) {
		updates.partnerGlobalId = row.partnerGlobalId;
	}
	if (hasUploadValue(row.mpnId)) {
		updates.mpnId = row.mpnId;
	}

	const finalSubscriptionName =
		(updates.subscriptionName as unknown) ?? record.subscriptionName;
	const finalLicensesCount =
		(updates.licensesCount as unknown) ?? record.licensesCount;
	if (
		shouldBecomeVisibleAfterRenewal(
			record,
			finalSubscriptionName,
			finalLicensesCount,
		)
	) {
		updates.dashboardVisible = true;
	}

	return updates;
}

// ─────────────────────────────────────────────────────────────────────
//  Insert (create) — CLAS backfill + visibility
// ─────────────────────────────────────────────────────────────────────

/**
 * CLAS attribute columns that can be backfilled onto a freshly-inserted
 * Renewal row from any sibling subscription belonging to the same customer.
 */
export const CLAS_BACKFILL_COLUMNS = [
	'distributorName',
	'distributorId',
	'partnerName',
	'partnerGlobalId',
	'mpnId',
	'customerTpid',
	'countryName',
	'copilotFit',
	'copilotIntent',
	'copilotCluster',
	'mwCspAnnualRenewal',
	'mwPaidSeatRange',
	'hasTransactedProduct',
	'hasCompete',
	'tenantIds',
	'dominantSkuGroup',
] as const;

/**
 * For each backfill column, take the most recent non-null value across the
 * provided sibling records. Returns a partial map; callers use it to fill
 * empty fields before insert.
 */
export function buildClasBackfill(
	siblings: ExistingSubscriptionRecord[] | undefined,
): Record<string, unknown> {
	if (!siblings || siblings.length === 0) return {};
	const sorted = [...siblings].sort((a, b) => {
		const ad = a.updatedAt instanceof Date ? a.updatedAt.getTime() : 0;
		const bd = b.updatedAt instanceof Date ? b.updatedAt.getTime() : 0;
		return bd - ad;
	});
	const out: Record<string, unknown> = {};
	for (const col of CLAS_BACKFILL_COLUMNS) {
		for (const sib of sorted) {
			const v = sib[col];
			if (v !== null && v !== undefined && v !== '') {
				out[col] = v;
				break;
			}
		}
	}
	return out;
}

/**
 * CLAS insert visibility: hidden iff both bounds of the Org Size range strictly
 * exceed 300. A row with no range, or either bound ≤ 300, is visible.
 * Renewal / non-CLAS inserts are always visible.
 */
export function resolveClasInsertVisibility(
	isClas: boolean,
	orgSizeRange: MappedRow['orgSizeRange'],
): boolean {
	return (
		!isClas ||
		!orgSizeRange ||
		orgSizeRange.lower <= 300 ||
		orgSizeRange.upper <= 300
	);
}

/**
 * Builds the column values for a new `external_subscriptions` row. Renewal
 * inserts (`isClas: false`) backfill empty CLAS attribute columns from the
 * customer's sibling rows. Returns everything except `id` / `orgId` / `source` /
 * `createdBy`, which the caller supplies.
 */
export function buildSubscriptionInsertValues(
	row: MappedRow,
	options: {
		isClas: boolean;
		siblingRecords?: ExistingSubscriptionRecord[];
	},
): Record<string, unknown> {
	const { isClas, siblingRecords } = options;

	// Renewal-side: pull CLAS attributes from the customer's other rows so the
	// new subscription carries the same enrichment state.
	const backfill = isClas ? {} : buildClasBackfill(siblingRecords);

	const pick = <K extends keyof MappedRow>(
		key: K,
		dbCol?: string,
	): MappedRow[K] | unknown | null => {
		const fromRow = row[key];
		if (fromRow !== undefined && fromRow !== null && (fromRow as unknown) !== '') {
			return fromRow;
		}
		const fromBackfill = backfill[dbCol ?? (key as string)];
		return fromBackfill ?? null;
	};

	const dashboardVisible = resolveClasInsertVisibility(isClas, row.orgSizeRange);

	return {
		distributorName: pick('distributorName'),
		distributorId: pick('distributorId'),
		partnerName: pick('partnerName'),
		partnerGlobalId: pick('partnerGlobalId'),
		mpnId: pick('mpnId'),
		customerTpid: pick('customerTpid'),
		accountName: row.accountName ?? null,
		countryName: pick('countryName'),
		copilotFit: pick('copilotFit'),
		copilotIntent: pick('copilotIntent'),
		copilotCluster: pick('copilotCluster'),
		mwCspAnnualRenewal: pick('mwCspAnnualRenewal'),
		mwPaidSeatRange: pick('mwPaidSeatRange'),
		hasTransactedProduct: pick('hasTransactedProduct'),
		hasCompete: pick('hasCompete'),
		tenantIds: pick('tenantIds'),
		subscriptionName: isClas ? null : (row.subscriptionName ?? null),
		licensesCount: row.licensesCount ?? null,
		subscriptionEndDate: row.subscriptionEndDate ?? null,
		type: isClas ? null : (row.type ?? null),
		dashboardVisible,
	};
}

// ─────────────────────────────────────────────────────────────────────
//  Renewal Partner — per-customer batch pairing
// ─────────────────────────────────────────────────────────────────────

/**
 * Columns copied from the "first DB row" onto inserts when a renewal upload
 * provides more rows than the customer currently has on file. Excludes the
 * renewal-mapper fields (subscription name, seats, end date, partner globalId,
 * mpnId) which come from the sheet row itself.
 */
export const RENEWAL_BATCH_INSERT_CARRYOVER_COLUMNS = [
	'customerTpid',
	'countryName',
	'partnerName',
	'distributorName',
	'distributorId',
	'copilotFit',
	'copilotIntent',
	'copilotCluster',
	'copilotEligibleM365Seats',
	'freeCopilotChatMAU',
	'copilotMAUPercentage',
	'copilotSeatsWhitespace',
	'allAgentMAU',
	'mciEligibility',
	'mciEngagementName',
	'adoptionStatus',
	'mwCspAnnualRenewal',
	'mwPaidSeatRange',
	'hasTransactedProduct',
	'hasCompete',
	'tenantIds',
	'dominantSkuGroup',
	'type',
] as const;

/** Sorts DB rows by creation: createdAt asc, then id asc. Stable + pure. */
export function sortDbRowsByCreation(
	rows: ExistingSubscriptionRecord[],
): ExistingSubscriptionRecord[] {
	return [...rows].sort((a, b) => {
		const at = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
		const bt = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
		if (at !== bt) return at - bt;
		return String(a.id ?? '').localeCompare(String(b.id ?? ''));
	});
}

/** A pairing plan for one customer's renewal-partner batch. */
export interface RenewalBatchPlan {
	/** Sheet row i overwrites DB record (paired by ordinal position). */
	overwrites: { sheetIndex: number; target: ExistingSubscriptionRecord }[];
	/** Extra sheet rows inserted, carrying CLAS/ASPX from the first DB row. */
	inserts: { sheetIndex: number; carryover: ExistingSubscriptionRecord }[];
	/** Leftover DB rows soft-deleted (hidden) when the sheet has fewer rows. */
	softDeleteIds: string[];
}

/**
 * Pairs a customer's renewal-partner sheet rows against their existing
 * valid-SKU DB rows by ordinal position:
 *
 *   sheet=1, db=1   → overwrite the DB row
 *   sheet=N, db=1   → overwrite first; insert N-1 with carryover from first DB row
 *   sheet=N, db=M (M ≤ N) → overwrite each pair; insert N-M with carryover
 *   sheet=1, db=M (M ≥ 2) → overwrite first; soft-delete the rest
 *
 * Callers must pass `validSkuDbRows` already filtered to partner-compatible
 * rows with a non-empty subscription name and sorted via
 * {@link sortDbRowsByCreation}. Pure: returns a plan; the app executes it.
 */
export function planRenewalPartnerBatch(
	sheetRows: MappedRow[],
	validSkuDbRows: ExistingSubscriptionRecord[],
): RenewalBatchPlan {
	const plan: RenewalBatchPlan = {
		overwrites: [],
		inserts: [],
		softDeleteIds: [],
	};

	if (validSkuDbRows.length === 0) return plan;

	const firstDbRow = validSkuDbRows[0];
	const pairCount = Math.min(sheetRows.length, validSkuDbRows.length);

	for (let i = 0; i < pairCount; i++) {
		plan.overwrites.push({ sheetIndex: i, target: validSkuDbRows[i] });
	}

	if (sheetRows.length > validSkuDbRows.length) {
		for (let i = pairCount; i < sheetRows.length; i++) {
			plan.inserts.push({ sheetIndex: i, carryover: firstDbRow });
		}
	} else if (validSkuDbRows.length > sheetRows.length) {
		for (let j = pairCount; j < validSkuDbRows.length; j++) {
			plan.softDeleteIds.push(validSkuDbRows[j].id);
		}
	}

	return plan;
}

/**
 * Builds the insert values for an extra renewal-partner sheet row, carrying
 * over CLAS/ASPX columns from the first DB row. Returns everything except
 * `id` / `orgId` / `source` / `createdBy`, which the caller supplies.
 */
export function buildRenewalCarryoverInsertValues(
	row: MappedRow,
	carryover: ExistingSubscriptionRecord,
): Record<string, unknown> {
	const values: Record<string, unknown> = {
		accountName: row.accountName ?? carryover.accountName ?? null,
		subscriptionName: row.subscriptionName ?? null,
		licensesCount: row.licensesCount ?? null,
		subscriptionEndDate: row.subscriptionEndDate ?? null,
		partnerGlobalId: hasUploadValue(row.partnerGlobalId)
			? row.partnerGlobalId
			: (carryover.partnerGlobalId ?? null),
		mpnId: hasUploadValue(row.mpnId) ? row.mpnId : (carryover.mpnId ?? null),
		dashboardVisible: true,
	};

	for (const col of RENEWAL_BATCH_INSERT_CARRYOVER_COLUMNS) {
		const v = carryover[col];
		if (v !== null && v !== undefined && v !== '') {
			values[col] = v;
		}
	}

	return values;
}
