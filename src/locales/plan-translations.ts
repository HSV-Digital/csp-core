// Maps ending-SKU ids (from `skus/upgrade-matrix.ts`) onto translation keys in
// `messages/<locale>.json`. Consumers use these instead of the English strings
// baked into the SKU data so plan copy localizes. Covers all five localizable
// fields: tagline, oneLiner, description, planHighlights, solutionCapabilities.
//
// The English text in `upgrade-matrix.ts` remains the canonical source and the
// fallback when a key is missing; the actual translated strings live in the
// app's `messages/<locale>.json` (this library ships no framework / next-intl
// dependency, only the key contract).

type EndingSkuId =
	| 'bs_cb'
	| 'bp_cb'
	| 'bp_cb_purview'
	| 'bp_defender'
	| 'bp_purview'
	| 'bp_defender_purview';

export const PLAN_TAGLINE_KEY: Record<EndingSkuId, string> = {
	bs_cb: 'proposal.plans.copilotBusiness.tagline',
	bp_cb: 'proposal.plans.copilotBusinessSecurity.tagline',
	bp_cb_purview: 'proposal.plans.businessE5.tagline',
	bp_defender: 'proposal.plans.businessPremium.tagline',
	bp_purview: 'proposal.plans.complianceE5.tagline',
	bp_defender_purview: 'proposal.plans.businessSecurityCompliance.tagline',
};

export const PLAN_ONELINER_KEY: Record<EndingSkuId, string> = {
	bs_cb: 'proposal.plans.copilotBusiness.oneLiner',
	bp_cb: 'proposal.plans.copilotBusinessSecurity.oneLiner',
	bp_cb_purview: 'proposal.plans.businessE5.oneLiner',
	bp_defender: 'proposal.plans.businessPremium.oneLiner',
	bp_purview: 'proposal.plans.complianceE5.oneLiner',
	bp_defender_purview: 'proposal.plans.businessSecurityCompliance.oneLiner',
};

export const PLAN_DESCRIPTION_KEY: Record<EndingSkuId, string> = {
	bs_cb: 'proposal.plans.copilotBusiness.description',
	bp_cb: 'proposal.plans.copilotBusinessSecurity.description',
	bp_cb_purview: 'proposal.plans.businessE5.description',
	bp_defender: 'proposal.plans.businessPremium.description',
	bp_purview: 'proposal.plans.complianceE5.description',
	bp_defender_purview: 'proposal.plans.businessSecurityCompliance.description',
};

export const PLAN_HIGHLIGHTS_KEYS: Record<EndingSkuId, string[]> = {
	bs_cb: [
		'proposal.features.webMobileDesktop',
		'proposal.features.aiSolutionGrounded',
		'proposal.features.builtInProtections',
	],
	bp_cb: [
		'proposal.features.everythingBusinessStandardCopilot',
		'proposal.features.conditionalAccess',
		'proposal.features.enhancedCyberthreat',
		'proposal.features.manualSensitivityLabels',
	],
	bp_cb_purview: [
		'proposal.features.everythingPremiumCopilot',
		'proposal.features.userSessionRisk',
		'proposal.features.automaticSensitivityLabels',
		'proposal.features.advancedDataSecurity',
		'proposal.features.detectionRiskyUsage',
	],
	bp_defender: [
		'proposal.features.everythingPremium',
		'proposal.features.comprehensiveXdr',
		'proposal.features.aiIdentityRisk',
		'proposal.features.aiEndpointSecurity',
		'proposal.features.aiPhishingProtection',
		'proposal.features.security400Apps',
	],
	bp_purview: [
		'proposal.features.everythingPremium',
		'proposal.features.aiDataLossPrevention',
		'proposal.features.automatedClassification',
		'proposal.features.simplifiedCompliance',
		'proposal.features.insiderRiskDetection',
	],
	bp_defender_purview: [
		'proposal.features.everythingPremium',
		'proposal.features.unifiedDataSecurity',
		'proposal.features.comprehensiveXdrLayered',
		'proposal.features.advancedComplianceIdentity',
		'proposal.features.endToEndGovernance',
	],
};

// Solution-capability bullets. Kept in their own `proposal.capabilities.*`
// namespace (separate from `proposal.features.*` used by highlights) so the two
// bullet lists can't collide. Strings that repeat verbatim across SKUs in
// `upgrade-matrix.ts` share a single key, mirroring the highlights approach.
export const PLAN_SOLUTION_CAPABILITIES_KEYS: Record<EndingSkuId, string[]> = {
	bs_cb: [
		'proposal.capabilities.aiSolutionGroundedContext',
		'proposal.capabilities.aiBuiltIntoApps',
		'proposal.capabilities.buildAgentsCopilotStudio',
		'proposal.capabilities.builtInProtections',
	],
	bp_cb: [
		'proposal.capabilities.aiSolutionGroundedContext',
		'proposal.capabilities.aiBuiltIntoApps',
		'proposal.capabilities.enhancedSecurityConditionalAccess',
		'proposal.capabilities.buildAgentsCopilotStudio',
	],
	bp_cb_purview: [
		'proposal.capabilities.aiSolutionGroundedContext',
		'proposal.capabilities.aiBuiltIntoApps',
		'proposal.capabilities.mostAdvancedSecurityOversharing',
		'proposal.capabilities.buildAgentsCopilotStudio',
	],
	bp_defender: [
		'proposal.capabilities.unifiedDataSecurityGovernance',
		'proposal.capabilities.comprehensiveXdrLayered',
		'proposal.capabilities.costSavings68',
	],
	bp_purview: [
		'proposal.capabilities.comprehensiveXdrCapabilities',
		'proposal.capabilities.machineSpeedDefence',
		'proposal.capabilities.preventativeControlsPosture',
		'proposal.capabilities.costSavings65',
	],
	bp_defender_purview: [
		'proposal.capabilities.aiDataLossPrevention',
		'proposal.capabilities.automatedClassificationRecords',
		'proposal.capabilities.integratedComplianceTools',
		'proposal.capabilities.costSavings47',
	],
};

export function isKnownEndingSku(id: string): id is EndingSkuId {
	return id in PLAN_DESCRIPTION_KEY;
}
