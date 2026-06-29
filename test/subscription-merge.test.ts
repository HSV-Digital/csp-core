import { describe, expect, it } from 'vitest';
import {
	detectSourceType,
	sourceTypeToUploadSource,
	SUBSCRIPTION_DEDUP,
	PARTNER_DEDUP,
	type MappedRow,
} from '../src/uploads/subscription-sources';
import {
	normalizeSubscriptionName,
	partnersAreCompatible,
	hasUploadValue,
	decideSubscriptionAction,
	buildClasEnrichUpdates,
	buildRenewalEnrichUpdates,
	buildRenewalOverwriteUpdates,
	buildClasBackfill,
	buildSubscriptionInsertValues,
	resolveClasInsertVisibility,
	sortDbRowsByCreation,
	planRenewalPartnerBatch,
	buildRenewalCarryoverInsertValues,
	shouldBecomeVisibleAfterRenewal,
} from '../src/uploads/subscription-merge';

describe('source detection', () => {
	it('detects RENEWAL_PARTNER from its signature columns', () => {
		expect(
			detectSourceType([
				'PGAMpnId',
				'MpnId',
				'CustomerName',
				'SubscriptionName',
				'LicensesCount',
				'SubscriptionEndDate',
			]),
		).toBe('RENEWAL_PARTNER');
	});

	it('detects CUSTOM and returns null when nothing matches', () => {
		expect(detectSourceType(['Customer Name', 'Country Name'])).toBe('CUSTOM');
		expect(detectSourceType(['foo', 'bar'])).toBeNull();
	});

	it('maps source types to upload provenance', () => {
		expect(sourceTypeToUploadSource('RENEWAL_MICROSOFT')).toBe('microsoft');
		expect(sourceTypeToUploadSource('CLAS_MICROSOFT')).toBe('microsoft');
		expect(sourceTypeToUploadSource('RENEWAL_PARTNER')).toBe('partner_center_upload');
		expect(sourceTypeToUploadSource('CLAS_PARTNER')).toBe('partner_center_upload');
		expect(sourceTypeToUploadSource('CUSTOM')).toBe('csv');
	});
});

describe('normalizeSubscriptionName', () => {
	it('strips MS product prefixes to a canonical form', () => {
		expect(normalizeSubscriptionName('O365 - M365 Business Basic')).toBe('business basic');
		expect(normalizeSubscriptionName('Microsoft 365 Business Basic')).toBe('business basic');
		expect(normalizeSubscriptionName('M365 Business Basic')).toBe('business basic');
		expect(normalizeSubscriptionName('Office 365 Business Premium')).toBe('business premium');
	});

	it('returns null for empty/whitespace', () => {
		expect(normalizeSubscriptionName(undefined)).toBeNull();
		expect(normalizeSubscriptionName('')).toBeNull();
		// trimmed before prefix-stripping: 'M365 ' → 'm365' (no trailing space to strip)
		expect(normalizeSubscriptionName('M365 ')).toBe('m365');
		expect(normalizeSubscriptionName('M365 Business Basic')).toBe('business basic');
	});
});

describe('partnersAreCompatible', () => {
	it('same when any identifier positively matches', () => {
		expect(partnersAreCompatible({ mpnId: '1' }, { id: 'x', mpnId: '1' })).toBe(true);
		expect(
			partnersAreCompatible({ partnerName: 'Acme' }, { id: 'x', partnerName: 'acme' }),
		).toBe(true);
	});

	it('different when any identifier mismatches and none match', () => {
		expect(
			partnersAreCompatible(
				{ partnerGlobalId: 'a' },
				{ id: 'x', partnerGlobalId: 'b' },
			),
		).toBe(false);
	});

	it('compatible (unknown) when identifiers cannot be compared', () => {
		expect(partnersAreCompatible({}, { id: 'x' })).toBe(true);
		expect(partnersAreCompatible({ mpnId: '1' }, { id: 'x' })).toBe(true);
	});

	it('same wins over different across identifier types', () => {
		expect(
			partnersAreCompatible(
				{ mpnId: '1', partnerName: 'Acme' },
				{ id: 'x', mpnId: '1', partnerName: 'Other' },
			),
		).toBe(true);
	});
});

describe('decideSubscriptionAction', () => {
	const renewalRule = SUBSCRIPTION_DEDUP.RENEWAL_MICROSOFT;
	const clasRule = SUBSCRIPTION_DEDUP.CLAS_MICROSOFT;

	it('CLAS enriches all customer+partner matches', () => {
		const row: MappedRow = { accountName: 'Acme', copilotFit: 'High' };
		const decision = decideSubscriptionAction(
			row,
			[{ id: 'a' }, { id: 'b' }],
			clasRule,
		);
		expect(decision.kind).toBe('enrich-clas');
		if (decision.kind === 'enrich-clas') {
			expect(decision.targets.map((t) => t.id)).toEqual(['a', 'b']);
		}
	});

	it('CLAS creates a stub when no candidates', () => {
		const decision = decideSubscriptionAction({ accountName: 'Acme' }, [], clasRule);
		expect(decision).toEqual({ kind: 'create', isClas: true });
	});

	it('renewal enriches a single normalized-name match', () => {
		const row: MappedRow = {
			accountName: 'Acme',
			subscriptionName: 'M365 Business Basic',
		};
		const decision = decideSubscriptionAction(
			row,
			[{ id: 'a', subscriptionName: 'Microsoft 365 Business Basic' }],
			renewalRule,
		);
		expect(decision).toEqual({
			kind: 'enrich-renewal',
			target: { id: 'a', subscriptionName: 'Microsoft 365 Business Basic' },
		});
	});

	it('renewal claims a CLAS stub (no subscription name) as fallback', () => {
		const row: MappedRow = {
			accountName: 'Acme',
			subscriptionName: 'Business Premium',
		};
		const decision = decideSubscriptionAction(
			row,
			[{ id: 'stub', subscriptionName: null }],
			renewalRule,
		);
		expect(decision.kind).toBe('enrich-renewal');
	});

	it('renewal creates when no match', () => {
		const decision = decideSubscriptionAction(
			{ accountName: 'Acme', subscriptionName: 'Business Basic' },
			[{ id: 'a', subscriptionName: 'Business Premium' }],
			renewalRule,
		);
		expect(decision).toEqual({ kind: 'create', isClas: false });
	});

	it('renewal flags ambiguous on 2+ matches', () => {
		const decision = decideSubscriptionAction(
			{ accountName: 'Acme', subscriptionName: 'Business Basic' },
			[
				{ id: 'a', subscriptionName: 'M365 Business Basic' },
				{ id: 'b', subscriptionName: 'Business Basic' },
			],
			renewalRule,
		);
		expect(decision.kind).toBe('ambiguous');
		if (decision.kind === 'ambiguous') {
			expect(decision.candidateIds).toEqual(['a', 'b']);
		}
	});

	it('skips when no match and source cannot create', () => {
		const noCreate = { ...PARTNER_DEDUP.CUSTOM } as never; // unused shape guard
		void noCreate;
		const decision = decideSubscriptionAction(
			{ accountName: 'Acme', subscriptionName: 'Business Basic' },
			[{ id: 'a', subscriptionName: 'Business Premium' }],
			{ ...renewalRule, canCreate: false },
		);
		expect(decision).toEqual({ kind: 'skip' });
	});
});

describe('enrichment update builders', () => {
	it('CLAS enrich is fill-empty only', () => {
		const updates = buildClasEnrichUpdates(
			{ copilotFit: 'High', partnerName: 'New' },
			{ id: 'x', copilotFit: null, partnerName: 'Existing' },
		);
		expect(updates.copilotFit).toBe('High');
		expect(updates.partnerName).toBeUndefined(); // existing kept
	});

	it('renewal enrich refreshes seats and flips visibility', () => {
		const updates = buildRenewalEnrichUpdates(
			{ subscriptionName: 'Business Basic', licensesCount: 50 },
			{ id: 'x', subscriptionName: null, licensesCount: null, dashboardVisible: false },
		);
		expect(updates.subscriptionName).toBe('Business Basic');
		expect(updates.licensesCount).toBe(50);
		expect(updates.dashboardVisible).toBe(true);
	});

	it('renewal overwrite owns subscriptionName/seats', () => {
		const updates = buildRenewalOverwriteUpdates(
			{ subscriptionName: 'Business Premium', licensesCount: 10 },
			{ id: 'x', subscriptionName: 'Business Basic', licensesCount: 5, dashboardVisible: true },
		);
		expect(updates.subscriptionName).toBe('Business Premium');
		expect(updates.licensesCount).toBe(10);
		expect(updates.dashboardVisible).toBeUndefined(); // already visible
	});

	it('shouldBecomeVisibleAfterRenewal only on hidden→complete', () => {
		expect(shouldBecomeVisibleAfterRenewal({ id: 'x', dashboardVisible: false }, 'BB', 1)).toBe(true);
		expect(shouldBecomeVisibleAfterRenewal({ id: 'x', dashboardVisible: true }, 'BB', 1)).toBe(false);
		expect(shouldBecomeVisibleAfterRenewal({ id: 'x', dashboardVisible: false }, 'BB', null)).toBe(false);
	});
});

describe('insert + backfill + visibility', () => {
	it('backfills most-recent non-null sibling value', () => {
		const out = buildClasBackfill([
			{ id: 'old', partnerName: 'Old', updatedAt: new Date(1000) },
			{ id: 'new', partnerName: 'New', updatedAt: new Date(2000) },
		]);
		expect(out.partnerName).toBe('New');
	});

	it('clas insert hidden iff both org-size bounds exceed 300', () => {
		expect(resolveClasInsertVisibility(true, { lower: 301, upper: 500 })).toBe(false);
		expect(resolveClasInsertVisibility(true, { lower: 100, upper: 500 })).toBe(true);
		expect(resolveClasInsertVisibility(true, undefined)).toBe(true);
		expect(resolveClasInsertVisibility(false, { lower: 301, upper: 500 })).toBe(true);
	});

	it('renewal insert backfills empty fields from siblings, keeps row values', () => {
		const values = buildSubscriptionInsertValues(
			{ accountName: 'Acme', subscriptionName: 'Business Basic', licensesCount: 20 },
			{ isClas: false, siblingRecords: [{ id: 's', partnerName: 'Sib', updatedAt: new Date(1) }] },
		);
		expect(values.subscriptionName).toBe('Business Basic');
		expect(values.partnerName).toBe('Sib');
		expect(values.dashboardVisible).toBe(true);
	});

	it('clas insert nulls subscription name + type', () => {
		const values = buildSubscriptionInsertValues(
			{ accountName: 'Acme', subscriptionName: 'X', type: 'Direct', copilotFit: 'High' },
			{ isClas: true },
		);
		expect(values.subscriptionName).toBeNull();
		expect(values.type).toBeNull();
		expect(values.copilotFit).toBe('High');
	});
});

describe('renewal partner batch pairing', () => {
	const db = (id: string, t: number, name: string): Record<string, unknown> => ({
		id,
		createdAt: new Date(t),
		subscriptionName: name,
	});

	it('sorts by createdAt asc then id asc', () => {
		const sorted = sortDbRowsByCreation([
			db('b', 2, 'x'),
			db('a', 1, 'x'),
			db('c', 1, 'x'),
		]);
		expect(sorted.map((r) => r.id)).toEqual(['a', 'c', 'b']);
	});

	it('sheet=1 db=1 → overwrite', () => {
		const plan = planRenewalPartnerBatch([{ accountName: 'A' }], [db('d1', 1, 'BB')]);
		expect(plan.overwrites).toHaveLength(1);
		expect(plan.inserts).toHaveLength(0);
		expect(plan.softDeleteIds).toHaveLength(0);
	});

	it('sheet=3 db=1 → overwrite 1, insert 2 with carryover from first', () => {
		const plan = planRenewalPartnerBatch(
			[{ accountName: 'A' }, { accountName: 'A' }, { accountName: 'A' }],
			[db('d1', 1, 'BB')],
		);
		expect(plan.overwrites.map((o) => o.sheetIndex)).toEqual([0]);
		expect(plan.inserts.map((i) => i.sheetIndex)).toEqual([1, 2]);
		expect(plan.inserts.every((i) => i.carryover.id === 'd1')).toBe(true);
	});

	it('sheet=1 db=2 → overwrite first, soft-delete rest', () => {
		const plan = planRenewalPartnerBatch(
			[{ accountName: 'A' }],
			[db('d1', 1, 'BB'), db('d2', 2, 'BP')],
		);
		expect(plan.overwrites.map((o) => o.target.id)).toEqual(['d1']);
		expect(plan.softDeleteIds).toEqual(['d2']);
	});

	it('carryover insert copies CLAS columns, keeps sheet renewal fields', () => {
		const values = buildRenewalCarryoverInsertValues(
			{ accountName: 'A', subscriptionName: 'BB', licensesCount: 5 },
			{ id: 'd1', countryName: 'United States', copilotFit: 'High', mpnId: '99' },
		);
		expect(values.subscriptionName).toBe('BB');
		expect(values.countryName).toBe('United States');
		expect(values.copilotFit).toBe('High');
		expect(values.mpnId).toBe('99'); // carryover (sheet had none)
		expect(values.dashboardVisible).toBe(true);
	});
});

describe('hasUploadValue', () => {
	it('treats empty/whitespace/non-string as no value', () => {
		expect(hasUploadValue('x')).toBe(true);
		expect(hasUploadValue('')).toBe(false);
		expect(hasUploadValue('   ')).toBe(false);
		expect(hasUploadValue(null)).toBe(false);
		expect(hasUploadValue(5)).toBe(false);
	});
});
