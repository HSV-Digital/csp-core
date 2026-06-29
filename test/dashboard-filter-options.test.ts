import { describe, expect, it } from 'vitest';
import {
	SEAT_RANGE_FILTER_OPTIONS,
	RENEWAL_WINDOW_FILTER_OPTIONS,
	ARR_BUCKET_FILTER_OPTIONS,
	CHAT_TO_PAID_FILTER_OPTIONS,
	BASE_SKU_FILTER_OPTIONS,
} from '../src/filters/dashboard-filter-options';
import { SEAT_RANGE_ORDER } from '../src/pricing/seat-range';

describe('dashboard filter options', () => {
	it('exposes the expected fixed vocabularies', () => {
		expect(RENEWAL_WINDOW_FILTER_OPTIONS).toHaveLength(5);
		expect(ARR_BUCKET_FILTER_OPTIONS).toHaveLength(4);
		expect(CHAT_TO_PAID_FILTER_OPTIONS).toEqual([
			'YES',
			'NO',
			'No information available',
		]);
		expect(BASE_SKU_FILTER_OPTIONS).toEqual([
			'Business Basic',
			'Business Standard',
			'Business Premium',
		]);
	});

	it('seat-range options stay in sync with SEAT_RANGE_ORDER values', () => {
		// Exposed as plain strings (the SeatRange *values*) to avoid coupling
		// consumers to the SeatRange enum identity — but must not drift from it.
		expect([...SEAT_RANGE_FILTER_OPTIONS]).toEqual(
			SEAT_RANGE_ORDER.map((r) => String(r)),
		);
	});

	it('all option sets are non-empty and unique', () => {
		for (const set of [
			SEAT_RANGE_FILTER_OPTIONS,
			RENEWAL_WINDOW_FILTER_OPTIONS,
			ARR_BUCKET_FILTER_OPTIONS,
			CHAT_TO_PAID_FILTER_OPTIONS,
			BASE_SKU_FILTER_OPTIONS,
		]) {
			expect(set.length).toBeGreaterThan(0);
			expect(new Set(set).size).toBe(set.length);
		}
	});
});
