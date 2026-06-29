import { describe, expect, it } from 'vitest';
import {
	buildStableSubscriptionId,
	parsePodMappingRowsFromParsedCsv,
	parseRenewalRowsFromParsedCsv,
} from '../src/uploads/renewal-csv-schema';
import {
	ALLOWED_UPLOAD_EXTENSIONS,
	getFileExtension,
	isAllowedUploadFile,
	isAllowedUploadFilename,
	isWithinUploadSizeLimit,
	MAX_UPLOAD_BYTES,
} from '../src/uploads/guardrails';
import {
	validateResellerHeaders,
	buildResellerHeaderIndex,
	validateResellerRow,
} from '../src/uploads/reseller-csv-schema';

describe('subscription csv schema parsing', () => {
	it('parses renewals rows using header aliases', () => {
		const headers = [
			'TPID',
			'Top Parent Name',
			'Subscription End Date',
			'Expiration Ending Product',
			'Expiration Ending Seats',
			'Type',
			'Reseller Name (From)',
			'Distributor Name (From)',
			'CSP Annualized Expiring Revenue',
			'Area',
			'SubRegion',
			'PDM',
			'PMM',
			'AI Workforce PSS',
			'AI Security PSS',
			'X-CSA PSA',
		];

		const rows = [
			[
				'123',
				'Acme Corp',
				'1/2/2027',
				'M365 E5',
				'10',
				'Direct',
				'Reseller A',
				'Distributor A',
				'$1000',
				'United States',
				'NA',
				'PDM_ALIAS',
				'PMM_ALIAS',
				'WORK_ALIAS',
				'SEC_ALIAS',
				'PSA_ALIAS',
			],
		];

		const parsed = parseRenewalRowsFromParsedCsv({
			sourceType: 'direct',
			csvPath: '/tmp/direct.csv',
			headers,
			rows,
		});

		expect(parsed).toHaveLength(1);
		expect(parsed[0].customerName).toBe('Acme Corp');
		expect(parsed[0].region).toBe('United States');
		expect(parsed[0].pdm).toBe('PDM_ALIAS');
	});

	it('parses pod mapping rows using solution area header aliases', () => {
		const headers = [
			'Alias',
			'PartnerOneName',
			'Role Title',
			'Cloud Solution Area',
			'Region',
		];
		const rows = [['USER1', 'Reseller A', 'PSS', 'AI Security', 'United States']];

		const parsed = parsePodMappingRowsFromParsedCsv({
			sourceType: 'direct',
			csvPath: '/tmp/mapping.csv',
			headers,
			rows,
		});

		expect(parsed).toHaveLength(1);
		expect(parsed[0].alias).toBe('USER1');
		expect(parsed[0].solutionArea).toBe('AI Security');
	});

	it('throws when renewals CSV is missing required header', () => {
		const headers = ['TPID', 'Customer Name'];
		const rows: string[][] = [];

		expect(() =>
			parseRenewalRowsFromParsedCsv({
				sourceType: 'direct',
				csvPath: '/tmp/direct.csv',
				headers,
				rows,
			}),
		).toThrow('missing required header');
	});

	it('throws when mapping CSV is missing required region header', () => {
		const headers = ['Alias', 'PartnerOneName', 'Role Title', 'Solution Area'];
		const rows: string[][] = [];

		expect(() =>
			parsePodMappingRowsFromParsedCsv({
				sourceType: 'indirect',
				csvPath: '/tmp/mapping.csv',
				headers,
				rows,
			}),
		).toThrow('missing required header');
	});

	it('builds deterministic stable ids for the same identity input', () => {
		const identity = 'direct|2|tpid-1|acme corp';
		const a = buildStableSubscriptionId(identity);
		const b = buildStableSubscriptionId(identity);

		expect(a).toBe(b);
		expect(a).toMatch(/^sub_[a-f0-9]{24}$/);
	});

	it('builds different stable ids for different identity input', () => {
		const a = buildStableSubscriptionId('direct|2|tpid-1|acme corp');
		const b = buildStableSubscriptionId('direct|3|tpid-1|acme corp');

		expect(a).not.toBe(b);
	});
});

describe('upload guardrails', () => {
	it('accepts allowed extensions and rejects others', () => {
		expect(ALLOWED_UPLOAD_EXTENSIONS).toEqual(['csv', 'xlsx', 'xls']);
		expect(isAllowedUploadFilename('renewals.CSV')).toBe(true);
		expect(isAllowedUploadFilename('book.xlsx')).toBe(true);
		expect(isAllowedUploadFilename('malware.exe')).toBe(false);
		expect(isAllowedUploadFilename('noextension')).toBe(false);
	});

	it('extracts the lower-cased extension', () => {
		expect(getFileExtension('a.b.CSV')).toBe('csv');
		expect(getFileExtension('plain')).toBe('');
	});

	it('enforces the 50 MB size limit', () => {
		expect(MAX_UPLOAD_BYTES).toBe(50 * 1024 * 1024);
		expect(isWithinUploadSizeLimit(MAX_UPLOAD_BYTES)).toBe(true);
		expect(isWithinUploadSizeLimit(MAX_UPLOAD_BYTES + 1)).toBe(false);
		expect(isWithinUploadSizeLimit(-1)).toBe(false);
	});

	it('combines extension + size checks', () => {
		expect(isAllowedUploadFile({ name: 'a.csv', size: 100 })).toBe(true);
		expect(isAllowedUploadFile({ originalname: 'a.csv', size: MAX_UPLOAD_BYTES + 1 })).toBe(false);
		expect(isAllowedUploadFile({ name: 'a.pdf', size: 1 })).toBe(false);
	});
});

describe('reseller csv schema', () => {
	it('reports missing required columns', () => {
		expect(validateResellerHeaders(['Customer Name'])).toEqual(['Country Name']);
		expect(validateResellerHeaders(['Customer', 'Country', 'Seats'])).toEqual([]);
	});

	it('validates a good row and normalizes license count', () => {
		const { index } = buildResellerHeaderIndex([
			'Customer Name',
			'Country Name',
			'Renewal Month',
			'License Count',
		]);
		const result = validateResellerRow(
			{
				'Customer Name': 'Northwind',
				'Country Name': 'United States',
				'Renewal Month': 'June',
				'License Count': '150.9',
			},
			index,
		);
		expect(result.error).toBeUndefined();
		expect(result.data?.licenseCount).toBe(150);
	});

	it('rejects an invalid region', () => {
		const { index } = buildResellerHeaderIndex(['Customer Name', 'Country Name']);
		const result = validateResellerRow(
			{ 'Customer Name': 'Acme', 'Country Name': 'Atlantis' },
			index,
		);
		expect(result.data).toBeUndefined();
		expect(result.error).toMatch(/Invalid Country Name/);
	});

	it('rejects an invalid renewal month', () => {
		const { index } = buildResellerHeaderIndex([
			'Customer Name',
			'Country Name',
			'Renewal Month',
		]);
		const result = validateResellerRow(
			{
				'Customer Name': 'Acme',
				'Country Name': 'Canada',
				'Renewal Month': 'Smarch',
			},
			index,
		);
		expect(result.error).toMatch(/Invalid Renewal Month/);
	});
});

import {
	ASPX_VISIBILITY_MAX_SEATS,
	ALLOWED_DOMINANT_SKU_GROUPS,
	ALLOWED_SUBSCRIPTION_NAME_ERROR,
	isAllowedSubscriptionName,
	isAspxDashboardVisible,
	isRequiredAllowedSubscriptionName,
	MAX_LICENSES_COUNT,
	parseLicensesCount,
	RESELLER_MAX_FILE_BYTES,
} from '../src/uploads/reseller-guardrails';

describe('reseller guardrails — constants', () => {
	it('keeps the reseller upload cap at 10 MB, distinct from the 50 MB renewal cap', () => {
		expect(RESELLER_MAX_FILE_BYTES).toBe(10 * 1024 * 1024);
		expect(RESELLER_MAX_FILE_BYTES).toBeLessThan(MAX_UPLOAD_BYTES);
	});

	it('caps seats and the ASPX visibility threshold at 300', () => {
		expect(MAX_LICENSES_COUNT).toBe(300);
		expect(ASPX_VISIBILITY_MAX_SEATS).toBe(300);
	});

	it('allows BP / BS / BB dominant SKU groups', () => {
		expect([...ALLOWED_DOMINANT_SKU_GROUPS]).toEqual(['BP', 'BS', 'BB']);
	});
});

describe('reseller guardrails — parseLicensesCount', () => {
	it('drops empty, non-numeric, and non-positive values', () => {
		expect(parseLicensesCount(undefined)).toBeUndefined();
		expect(parseLicensesCount('')).toBeUndefined();
		expect(parseLicensesCount('abc')).toBeUndefined();
		expect(parseLicensesCount('0')).toBeUndefined();
		expect(parseLicensesCount('-5')).toBeUndefined();
	});

	it('passes through values within the cap', () => {
		expect(parseLicensesCount('1')).toBe(1);
		expect(parseLicensesCount('150')).toBe(150);
		expect(parseLicensesCount('300')).toBe(300);
	});

	it('clamps values above the cap down to 300', () => {
		expect(parseLicensesCount('301')).toBe(300);
		expect(parseLicensesCount('99999')).toBe(300);
	});
});

describe('reseller guardrails — subscription name allow-list', () => {
	it('lenient variant accepts empty and allowed names, rejects unknown', () => {
		expect(isAllowedSubscriptionName(undefined)).toBe(true);
		expect(isAllowedSubscriptionName('')).toBe(true);
		expect(isAllowedSubscriptionName('  ')).toBe(true);
		expect(isAllowedSubscriptionName('Business Standard + Copilot')).toBe(true);
		expect(isAllowedSubscriptionName('BUSINESS premium')).toBe(true);
		expect(isAllowedSubscriptionName('Enterprise E5')).toBe(false);
	});

	it('required variant rejects empty, accepts allowed names', () => {
		expect(isRequiredAllowedSubscriptionName(undefined)).toBe(false);
		expect(isRequiredAllowedSubscriptionName('')).toBe(false);
		expect(isRequiredAllowedSubscriptionName('Business Basic')).toBe(true);
		expect(isRequiredAllowedSubscriptionName('Foobar')).toBe(false);
	});

	it('exposes the shared error message', () => {
		expect(ALLOWED_SUBSCRIPTION_NAME_ERROR).toContain('Business Basic');
		expect(ALLOWED_SUBSCRIPTION_NAME_ERROR).toContain('Business Premium');
	});
});

describe('reseller guardrails — isAspxDashboardVisible', () => {
	it('hides rows above the seat threshold', () => {
		expect(isAspxDashboardVisible({ copilotEligibleM365Seats: 301 })).toBe(false);
		expect(isAspxDashboardVisible({ copilotEligibleM365Seats: 300 })).toBe(true);
		expect(isAspxDashboardVisible({ copilotEligibleM365Seats: null })).toBe(true);
	});

	it('hides rows whose dominant SKU group is set but not allowed', () => {
		expect(
			isAspxDashboardVisible({ copilotEligibleM365Seats: 10, dominantSkuGroup: 'E5' }),
		).toBe(false);
		expect(
			isAspxDashboardVisible({ copilotEligibleM365Seats: 10, dominantSkuGroup: ' bp ' }),
		).toBe(true);
		expect(
			isAspxDashboardVisible({ copilotEligibleM365Seats: 10, dominantSkuGroup: null }),
		).toBe(true);
	});
});
