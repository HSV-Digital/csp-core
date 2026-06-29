import { CustomerRegion } from '../types';

/**
 * Reseller subscription CSV schema, header aliases, normalizers, and row
 * validators. Pure: the PapaParse call + file I/O stay in the app, which passes
 * already-parsed rows (`Record<header, value>`) to {@link validateResellerRow}.
 */

export interface ResellerCsvRow {
	customerName: string;
	customerTpid: string;
	countryName: string;
	renewalMonth: string;
	subscriptionName: string;
	licenseCount: number;
}

export interface RejectedRow {
	rowNumber: number;
	raw: Record<string, string>;
	error: string;
}

export interface ResellerCsvParseResult {
	valid: ResellerCsvRow[];
	rejected: RejectedRow[];
}

/** Header alias → normalized field. Keys are lower-cased headers. */
export const RESELLER_COLUMN_MAP: Record<string, keyof ResellerCsvRow> = {
	'customer name': 'customerName',
	customer: 'customerName',
	'customer tpid': 'customerTpid',
	tpid: 'customerTpid',
	'country name': 'countryName',
	country: 'countryName',
	region: 'countryName',
	'renewal month': 'renewalMonth',
	'microsoft 365 subscription': 'subscriptionName',
	subscription: 'subscriptionName',
	'subscription name': 'subscriptionName',
	sku: 'subscriptionName',
	'current sku': 'subscriptionName',
	'license count': 'licenseCount',
	licenses: 'licenseCount',
	seats: 'licenseCount',
	'number of seats': 'licenseCount',
};

export const RESELLER_REQUIRED_COLUMNS: readonly (keyof ResellerCsvRow)[] = [
	'customerName',
	'countryName',
];

const DISPLAY_NAMES: Record<keyof ResellerCsvRow, string> = {
	customerName: 'Customer Name',
	customerTpid: 'Customer TPID',
	countryName: 'Country Name',
	renewalMonth: 'Renewal Month',
	subscriptionName: 'Microsoft 365 Subscription',
	licenseCount: 'License Count',
};

const VALID_REGIONS = new Set<string>(Object.values(CustomerRegion));

export const RESELLER_VALID_MONTHS: ReadonlySet<string> = new Set([
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
]);

export function normalizeResellerHeader(header: string): string {
	return header.replace(/^﻿/u, '').trim().toLowerCase();
}

export type ResellerHeaderIndex = Map<string, keyof ResellerCsvRow>;

export function buildResellerHeaderIndex(headers: string[]): {
	index: ResellerHeaderIndex;
	missing: string[];
} {
	const index: ResellerHeaderIndex = new Map();
	const matched = new Set<keyof ResellerCsvRow>();

	for (const header of headers) {
		const cleaned = normalizeResellerHeader(header);
		const field = RESELLER_COLUMN_MAP[cleaned];
		if (field) {
			index.set(header, field);
			matched.add(field);
		}
	}

	const missing = RESELLER_REQUIRED_COLUMNS.filter((f) => !matched.has(f)).map(
		(f) => DISPLAY_NAMES[f],
	);

	return { index, missing };
}

/** Returns the display names of any required columns missing from `headers`. */
export function validateResellerHeaders(headers: string[]): string[] {
	return buildResellerHeaderIndex(headers).missing;
}

function getField(
	row: Record<string, string>,
	headerIndex: ResellerHeaderIndex,
	field: keyof ResellerCsvRow,
): string {
	for (const [header, f] of headerIndex) {
		if (f === field) return (row[header] ?? '').trim();
	}
	return '';
}

export function validateResellerRow(
	row: Record<string, string>,
	headerIndex: ResellerHeaderIndex,
): { data?: ResellerCsvRow; error?: string } {
	const customerName = getField(row, headerIndex, 'customerName');
	if (!customerName) return { error: 'Customer Name is required' };

	const countryName = getField(row, headerIndex, 'countryName');
	if (!countryName) return { error: 'Country Name is required' };
	if (!VALID_REGIONS.has(countryName)) {
		return {
			error: `Invalid Country Name "${countryName}". Must be one of: ${[
				...VALID_REGIONS,
			].join(', ')}`,
		};
	}

	const customerTpid = getField(row, headerIndex, 'customerTpid');

	const renewalMonth = getField(row, headerIndex, 'renewalMonth');
	if (renewalMonth && !RESELLER_VALID_MONTHS.has(renewalMonth)) {
		return {
			error: `Invalid Renewal Month "${renewalMonth}". Must be a month name (e.g. January, February)`,
		};
	}

	const subscriptionName = getField(row, headerIndex, 'subscriptionName');

	const licenseCountRaw = getField(row, headerIndex, 'licenseCount');
	let licenseCount = 0;
	if (licenseCountRaw) {
		licenseCount = Number(licenseCountRaw);
		if (!Number.isFinite(licenseCount) || licenseCount < 0) {
			return {
				error: `Invalid License Count "${licenseCountRaw}". Must be a non-negative number`,
			};
		}
		licenseCount = Math.floor(licenseCount);
	}

	return {
		data: {
			customerName,
			customerTpid,
			countryName,
			renewalMonth,
			subscriptionName,
			licenseCount,
		},
	};
}

function escapeCsvValue(value: string): string {
	if (value.includes(',') || value.includes('"') || value.includes('\n')) {
		return `"${value.replace(/"/g, '""')}"`;
	}
	return value;
}

export function generateResellerSampleCsv(): string {
	const headers = [
		'Customer Name',
		'Customer TPID',
		'Country Name',
		'Renewal Month',
		'Microsoft 365 Subscription',
		'License Count',
	];
	const sample = [
		'Northwind Traders,10045,United States,June,Business Standard,150',
		'Contoso Ltd,,Canada,September,Business Premium,200',
	];
	return [headers.join(','), ...sample].join('\n');
}

export function generateResellerRejectedCsv(rejected: RejectedRow[]): string {
	if (rejected.length === 0) return '';
	const allKeys = new Set<string>();
	for (const r of rejected) {
		for (const key of Object.keys(r.raw)) {
			allKeys.add(key);
		}
	}
	const headers = [...allKeys, 'Error'];
	const rows = rejected.map((r) => {
		const values = [...allKeys].map((key) => escapeCsvValue(r.raw[key] ?? ''));
		values.push(escapeCsvValue(r.error));
		return values.join(',');
	});
	return [headers.map(escapeCsvValue).join(','), ...rows].join('\n');
}

export const RESELLER_CSV_COLUMN_SPEC = [
	{ column: 'Customer Name', type: 'Text', values: 'Required' },
	{ column: 'Customer TPID', type: 'Number', values: 'Optional' },
	{
		column: 'Country Name',
		type: 'Text',
		values: Object.values(CustomerRegion).join(', '),
	},
	{ column: 'Renewal Month', type: 'Text', values: 'January, February, ... December' },
	{
		column: 'Microsoft 365 Subscription',
		type: 'Text',
		values: 'Business Basic, Business Standard, Business Premium, Other',
	},
	{ column: 'License Count', type: 'Number', values: 'Optional, >= 0' },
] as const;
