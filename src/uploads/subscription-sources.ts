/**
 * Multi-source subscription ingest: source types, the per-source column→row
 * shape, the declarative dedup/role config (who can create a base row vs only
 * enrich), and the header-signature source detector.
 *
 * Pure: no DB, no parser, no framework. The app fetches DB candidates and runs
 * the Drizzle writes; it asks this module *which* source a file is, *whether*
 * that source may create rows, and *which* columns identify the customer /
 * partner / subscription. The actual field-level merge lives in
 * `subscription-merge.ts`.
 *
 * Extracted verbatim from pupp-ms-csp-partner:
 *   - `apps/api/src/upload/upload.types.ts`
 *   - `apps/api/src/upload/dedup-config.ts`
 *   - `apps/api/src/upload/source-detector.ts`
 *   - `apps/api/src/upload/processors/subscription.processor.ts`
 *     (`sourceTypeToUploadSource`)
 *
 * NOTE: this `UploadSourceType` (the 5-way multi-source union) is distinct from
 * the renewal-seed `SourceType` (`'direct' | 'indirect'`) in
 * `renewal-csv-schema.ts`; they model different pipelines and are intentionally
 * named apart so the `uploads` barrel can re-export both.
 */

/** The five upload sources the multi-source ingest pipeline understands. */
export type UploadSourceType =
	| 'RENEWAL_MICROSOFT'
	| 'RENEWAL_PARTNER'
	| 'CLAS_MICROSOFT'
	| 'CLAS_PARTNER'
	| 'CUSTOM';

/** Provenance stamped on an `external_subscriptions` row. */
export type UploadSource =
	| 'form'
	| 'csv'
	| 'xlsx'
	| 'microsoft'
	| 'partner_center_api'
	| 'partner_center_upload';

/**
 * Normalized row shape every column-mapper produces. Optional everywhere: a
 * given source only fills the columns it carries.
 */
export interface MappedRow {
	distributorName?: string;
	distributorId?: string;
	partnerName?: string;
	partnerGlobalId?: string;
	mpnId?: string;
	customerTpid?: string;
	accountName?: string;
	countryName?: string;
	copilotFit?: string;
	copilotIntent?: string;
	copilotCluster?: string;
	mwCspAnnualRenewal?: string;
	mwPaidSeatRange?: string;
	hasTransactedProduct?: string;
	hasCompete?: string;
	tenantIds?: string;
	subscriptionName?: string;
	licensesCount?: number;
	subscriptionEndDate?: string;
	type?: string;
	/** Raw Org Size range bounds from CLAS sheets; used for dashboard visibility. */
	orgSizeRange?: { lower: number; upper: number };
}

/**
 * An already-persisted `external_subscriptions` row, as fetched by the app.
 * Typed loosely so the library never depends on the DB schema; the merge
 * functions only read named fields off it.
 */
export interface ExistingSubscriptionRecord {
	id: string;
	[column: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────────
//  SUBSCRIPTION dedup config  (external_subscriptions table)
// ─────────────────────────────────────────────────────────────────────
//
//  How matching works (executed by the app + `decideSubscriptionAction`):
//   1. Fetch candidates from DB by  customer  +  orgId
//   2. Narrow in JS by  subscription  (normalized name comparison)
//   3. Narrow in JS by  partner  (same-type identifier must match,
//      no overlapping type = treat as same, both empty = treat as same)
//   4. 0 matches → create | 1 match → enrich | 2+ → flag ambiguous
//
//  CLAS sources have no subscription identity so step 2 is skipped;
//  they enrich ALL records that match customer + partner.
// ─────────────────────────────────────────────────────────────────────

export interface SubscriptionDedupRule {
	/** Columns used to locate the customer (checked in priority order) */
	customer: ('customerTpid' | 'accountName')[];
	/** Columns used to identify the partner (for same-partner check) */
	partner: ('partnerGlobalId' | 'mpnId' | 'partnerName')[];
	/** Columns used to match the subscription itself */
	subscription: 'subscriptionName'[];
	/** Can this source create a brand-new external_subscriptions row? */
	canCreate: boolean;
}

export const SUBSCRIPTION_DEDUP: Record<UploadSourceType, SubscriptionDedupRule> = {
	/*
	 * Microsoft Renewal list
	 * Has: Distributor, Reseller Name, TPID, Customer Name, Product, Seats, End Date, Type
	 */
	RENEWAL_MICROSOFT: {
		customer: ['customerTpid', 'accountName'],
		partner: ['partnerName'],
		subscription: ['subscriptionName'],
		canCreate: true,
	},

	/*
	 * Partner Center renewal export
	 * Has: PGAMpnId, MpnId, CustomerName, SubscriptionName, LicensesCount, EndDate
	 * Missing: Distributor, Reseller Name, TPID, Type
	 */
	RENEWAL_PARTNER: {
		customer: ['accountName'],
		partner: ['partnerGlobalId', 'mpnId'],
		subscription: ['subscriptionName'],
		canCreate: true,
	},

	/*
	 * CLAS Microsoft list  (Copilot / AI enrichment)
	 * Has: Distributor, Partner Name, Partner Global/One ID, TPID, Account Name, CLAS fields
	 * No subscription-level identity → enriches all rows for the customer+partner
	 */
	CLAS_MICROSOFT: {
		customer: ['customerTpid', 'accountName'],
		partner: ['partnerName', 'partnerGlobalId', 'mpnId'],
		subscription: [],
		canCreate: true, // creates a stub row if nothing exists yet
	},

	/*
	 * CLAS Partner list
	 * Has: PartnerName, GlobalID, CustomerID, AccountName, CLAS fields
	 * No subscription-level identity
	 */
	CLAS_PARTNER: {
		customer: ['customerTpid', 'accountName'],
		partner: ['partnerName', 'partnerGlobalId'],
		subscription: [],
		canCreate: true,
	},

	/*
	 * Custom / generic CSV
	 * Has: Customer Name, Country (partner info optional)
	 */
	CUSTOM: {
		customer: ['accountName'],
		partner: [],
		subscription: ['subscriptionName'],
		canCreate: true,
	},
};

// ─────────────────────────────────────────────────────────────────────
//  PARTNER dedup config  (master_partners table)
// ─────────────────────────────────────────────────────────────────────

export interface PartnerDedupRule {
	/** Columns to search for an existing master_partners row (priority order) */
	matchBy: ('globalId' | 'name' | 'mpnId')[];
	/** Can this source insert a new master_partners row? */
	canCreate: boolean;
}

export const PARTNER_DEDUP: Record<UploadSourceType, PartnerDedupRule> = {
	RENEWAL_MICROSOFT: {
		matchBy: ['name'],
		canCreate: true, // has Reseller Name
	},

	RENEWAL_PARTNER: {
		matchBy: ['globalId', 'mpnId'],
		canCreate: true, // org's MPN ID is stamped as oneId on every row
	},

	CLAS_MICROSOFT: {
		matchBy: ['globalId', 'name', 'mpnId'],
		canCreate: true, // has Partner Name + Global/One ID
	},

	CLAS_PARTNER: {
		matchBy: ['globalId', 'name'],
		canCreate: true, // has PartnerName + GlobalID
	},

	CUSTOM: {
		matchBy: [],
		canCreate: false, // no partner info in custom uploads
	},
};

// ─────────────────────────────────────────────────────────────────────
//  DISTRIBUTOR dedup config  (master_distributors table)
// ─────────────────────────────────────────────────────────────────────

export interface DistributorDedupRule {
	matchBy: ('distributorId' | 'name')[];
	canCreate: boolean;
}

export const DISTRIBUTOR_DEDUP: Record<UploadSourceType, DistributorDedupRule> = {
	RENEWAL_MICROSOFT: {
		matchBy: ['distributorId', 'name'],
		canCreate: true,
	},

	RENEWAL_PARTNER: {
		matchBy: [],
		canCreate: false, // no distributor info
	},

	CLAS_MICROSOFT: {
		matchBy: ['name'],
		canCreate: true, // has Distributor Name
	},

	CLAS_PARTNER: {
		matchBy: [],
		canCreate: false, // no distributor info
	},

	CUSTOM: {
		matchBy: [],
		canCreate: false,
	},
};

// ─────────────────────────────────────────────────────────────────────
//  CUSTOMER dedup config  (master_customers table)
// ─────────────────────────────────────────────────────────────────────

export interface CustomerDedupRule {
	matchBy: ('customerTpid' | 'accountName')[];
	canCreate: boolean;
}

export const CUSTOMER_DEDUP: Record<UploadSourceType, CustomerDedupRule> = {
	RENEWAL_MICROSOFT: {
		matchBy: ['customerTpid', 'accountName'],
		canCreate: true,
	},

	RENEWAL_PARTNER: {
		matchBy: ['accountName'],
		canCreate: true,
	},

	CLAS_MICROSOFT: {
		matchBy: ['customerTpid', 'accountName'],
		canCreate: true,
	},

	CLAS_PARTNER: {
		matchBy: ['customerTpid', 'accountName'],
		canCreate: true,
	},

	CUSTOM: {
		matchBy: ['accountName'],
		canCreate: true,
	},
};

// ─────────────────────────────────────────────────────────────────────
//  Source detection (header signature → source type)
// ─────────────────────────────────────────────────────────────────────

export interface SourceSignature {
	sourceType: UploadSourceType;
	requiredColumns: string[];
}

export const SOURCE_SIGNATURES: SourceSignature[] = [
	{
		sourceType: 'RENEWAL_MICROSOFT',
		requiredColumns: [
			'Distributor Name (From)',
			'Reseller Name (From)',
			'TPID',
			'Customer Name',
			'Expiration Ending Product',
			'Expiration Ending Seats',
			'Subscription End Date',
			'Type',
			'Distributor ID (From)',
		],
	},
	{
		sourceType: 'RENEWAL_PARTNER',
		requiredColumns: [
			'PGAMpnId',
			'MpnId',
			'CustomerName',
			'SubscriptionName',
			'LicensesCount',
			'SubscriptionEndDate',
		],
	},
	{
		sourceType: 'CLAS_MICROSOFT',
		requiredColumns: [
			'Distributor Name',
			'Partner Name (Reseller Name)',
			'Partner Global ID',
			'Partner One ID',
			'CustomerTPID',
			'Account Name',
			'Copilot Fit',
			'Copilot Intent',
			'Copilot Cluster',
			'TenantIDs',
		],
	},
	{
		sourceType: 'CLAS_PARTNER',
		requiredColumns: [
			'PartnerName',
			'GlobalID',
			'CustomerID',
			'AccountName',
			'Country',
			'M365_CoPilot_Fit',
			'M365_CoPilot_Intent',
			'M365_CoPilot_Cluster',
			'Has_MW_CSP_Annual_Renewal',
		],
	},
	{
		sourceType: 'CUSTOM',
		requiredColumns: ['Customer Name', 'Country Name'],
	},
];

/**
 * Returns the first source type whose required columns are all present in
 * `headers` (case-insensitive), or `null` when no signature matches.
 */
export function detectSourceType(headers: string[]): UploadSourceType | null {
	const normalizedHeaders = new Set(headers.map((h) => h.trim().toLowerCase()));

	for (const signature of SOURCE_SIGNATURES) {
		const allPresent = signature.requiredColumns.every((col) =>
			normalizedHeaders.has(col.toLowerCase()),
		);
		if (allPresent) {
			return signature.sourceType;
		}
	}

	return null;
}

/** Maps an upload source type to the provenance stamped on inserted rows. */
export function sourceTypeToUploadSource(
	sourceType: UploadSourceType,
): UploadSource {
	if (sourceType === 'RENEWAL_MICROSOFT' || sourceType === 'CLAS_MICROSOFT') {
		return 'microsoft';
	}
	if (sourceType === 'RENEWAL_PARTNER' || sourceType === 'CLAS_PARTNER') {
		return 'partner_center_upload';
	}
	return 'csv';
}
