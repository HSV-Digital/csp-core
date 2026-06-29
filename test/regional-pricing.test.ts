import { describe, expect, it } from 'vitest';
import {
	buildRegionalPricingContext,
	getStrategicAcceleratorRate,
	resolveCountryFromRegion,
	SUPPORTED_CURRENCIES,
} from '../src/pricing/regional-pricing';

describe('SG / MY map to USD (by design, not a bug)', () => {
	it.each([
		['Singapore', 'SG'],
		['Malaysia', 'MY'],
	])('%s resolves to %s with USD currency', (region, expectedCountry) => {
		expect(resolveCountryFromRegion(region)).toBe(expectedCountry);
		const ctx = buildRegionalPricingContext({ region });
		expect(ctx.country).toBe(expectedCountry);
		expect(ctx.currency).toBe('USD');
		expect(ctx.fallbackApplied).toBe(false);
	});
});

describe('regional pricing fallback chain', () => {
	it('falls back to US/USD for a missing region', () => {
		const ctx = buildRegionalPricingContext({ region: null });
		expect(ctx.country).toBe('US');
		expect(ctx.currency).toBe('USD');
		expect(ctx.fallbackApplied).toBe(true);
		expect(ctx.fallbackReason).toBe('missing_region');
	});

	it('falls back to US/USD for an unknown region', () => {
		const ctx = buildRegionalPricingContext({ region: 'Atlantis' });
		expect(ctx.country).toBe('US');
		expect(ctx.currency).toBe('USD');
		expect(ctx.fallbackApplied).toBe(true);
		expect(ctx.fallbackReason).toBe('unknown_region');
	});

	it('resolves a known region with no fallback', () => {
		const ctx = buildRegionalPricingContext({ region: 'Canada' });
		expect(ctx.country).toBe('CA');
		expect(ctx.currency).toBe('CAD');
		expect(ctx.fallbackApplied).toBe(false);
	});
});

describe('strategic accelerator rate is resolved from the original region', () => {
	it('uses 4% for IN/MY/SG and 3% elsewhere', () => {
		expect(getStrategicAcceleratorRate('IN')).toBe(0.04);
		expect(getStrategicAcceleratorRate('MY')).toBe(0.04);
		expect(getStrategicAcceleratorRate('SG')).toBe(0.04);
		expect(getStrategicAcceleratorRate('US')).toBe(0.03);
		expect(getStrategicAcceleratorRate('CA')).toBe(0.03);
	});

	it('a currency override does not change the source region country', () => {
		// India region, but the partner views prices in USD. The regionCountry
		// (which drives the accelerator rate) must remain IN.
		const ctx = buildRegionalPricingContext({
			region: 'India',
			currencyOverride: 'USD',
		});
		expect(ctx.regionCountry).toBe('IN');
		expect(getStrategicAcceleratorRate(ctx.regionCountry)).toBe(0.04);
		// The display currency follows the override.
		expect(ctx.currency).toBe('USD');
	});
});

describe('supported currencies', () => {
	it('includes the documented set', () => {
		for (const code of [
			'USD',
			'CAD',
			'BRL',
			'NZD',
			'AUD',
			'NOK',
			'GBP',
			'DKK',
			'SEK',
			'EUR',
			'INR',
		]) {
			expect(SUPPORTED_CURRENCIES).toContain(code);
		}
	});
});
