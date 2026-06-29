import { INCENTIVE_RATES } from '../skus/upgrade-matrix';

export {
	INCENTIVE_RATES,
	NEW_CUSTOMER_INCENTIVE_RATE,
	STRATEGIC_ACCELERATOR_SKU_IDS,
	STRATEGIC_ACCELERATOR_STARTING_SKU_ID,
} from '../skus/upgrade-matrix';

export { getStrategicAcceleratorRate } from '../pricing/regional-pricing';

export { calculateIncentives } from '../pricing/rules-engine';
export type { CalculateIncentivesInput } from '../pricing/rules-engine';

/** Convenience named rate constants derived from {@link INCENTIVE_RATES}. */
export const CSP_CORE_RATE = INCENTIVE_RATES.cspCore;
export const STRATEGIC_ACCELERATOR_RATE = INCENTIVE_RATES.strategicAccelerator;
export const GROWTH_ACCELERATOR_RATE = INCENTIVE_RATES.growthAccelerator;
export const TOTAL_INCENTIVE_RATE = INCENTIVE_RATES.totalRate;
