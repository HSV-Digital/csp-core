/**
 * GTM asset link catalog — the editable single source of truth for the external
 * and blob-hosted links rendered in the proposal "Assets" panel.
 *
 * Pulled from `apps/web/src/components/proposal/AssetsLeftColumn.tsx`, where they
 * were hardcoded. Moving them here makes them editable in one place and visible
 * to both the web and api apps. Pure data only — no React / icons / framework
 * deps (the app maps labels onto its own icons and base URLs).
 *
 * Two kinds of link live here:
 *   - External Microsoft-hosted URLs (Business Case Builder, launch kits, Learn
 *     paths…) — stored as full absolute URLs; they are not environment-specific.
 *   - Own blob-hosted PDFs (sales enablement) — stored as relative file names;
 *     the app composes the final URL against its blob/CDN base.
 */

export interface ExternalLink {
	label: string;
	url: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Copilot Business
 * ──────────────────────────────────────────────────────────────────────── */

export const COPILOT_BUSINESS_LINKS: readonly ExternalLink[] = [
	{
		label: 'Business Case Builder',
		url: 'https://bcbv2.transform.microsoft.com/',
	},
	{
		label: 'Copilot and Chat envisioning tool',
		url: 'https://microsoftpartners.microsoft.com/Downloads/?filename=abs/protected/Copilot-Chat-Value-Envisioning-Tool.xlsx',
	},
];

export const COPILOT_BUSINESS_AGENTS_LINK: ExternalLink = {
	label: 'Building Agents with Microsoft Pitch deck',
	url: 'https://microsoftpartners.microsoft.com/Downloads/?filename=abs/unprotected/Building-Agents-with-MS-pitch-deck.pptx',
};

/** What the GTM launch kit contains (labels only; the app supplies icons). */
export const GTM_KIT_CONTENTS: readonly string[] = [
	'Customer pitch deck',
	'Promotion one-sliders',
	'To-customer flyers',
	'To-customer e-mails',
	'Sizzle videos',
];

/** GTM Kit ("M365 Copilot Business Launch Kit") download, per language. */
export const GTM_KIT_LANGUAGES: readonly ExternalLink[] = [
	{
		label: 'English',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit.zip',
	},
	{
		label: 'Brazilian Portuguese',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit.zip',
	},
	{
		label: 'Spanish',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Spanish.zip',
	},
	{
		label: 'French',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-French.zip',
	},
	{
		label: 'German',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-German.zip',
	},
	{
		label: 'Japanese',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Japanese.zip',
	},
	{
		label: 'Simplified Chinese',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-ChineseSimp.zip',
	},
	{
		label: 'Traditional Chinese',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-ChineseTrad.zip',
	},
	{
		label: 'Italian',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Italian.zip',
	},
	{
		label: 'Russian',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Russian.zip',
	},
	{
		label: 'Korean',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Korean.zip',
	},
	{
		label: 'Turkish',
		url: 'https://microsoftpartners.microsoft.com/downloads?filename=abs/protected/M365-Copilot-Business-Launch-Kit-Turkish.zip',
	},
];

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Explore Sales Guidance  (own blob-hosted, per ending-SKU PDFs)
 *
 * Stored as relative file names. The app builds the URL as
 * `${base}/${encodeURIComponent(fileName)}` where `base` should come from env
 * (the current hardcoded value is kept below for reference / parity).
 * ──────────────────────────────────────────────────────────────────────── */

/**
 * Current blob base for sales-enablement PDFs. Prefer sourcing this from app
 * env (e.g. `azureCdnBaseUrl`) rather than hardcoding; kept here to preserve
 * the existing behavior during migration.
 */
export const SALES_ENABLEMENT_PDF_BASE_URL =
	'https://agentbprodstorage.blob.core.windows.net/pdf-exports/sales-enablement';

export interface SalesEnablementPdf {
	label: string;
	fileName: string;
}

export const SALES_ENABLEMENT_PDFS: Record<string, SalesEnablementPdf> = {
	bs_cb: {
		label: 'Copilot Business + Business Standard',
		fileName: 'Copilot Business + Business Standard.pdf',
	},
	bp_cb: {
		label: 'Copilot Business + Business Premium',
		fileName: 'Copilot Business + Business Premium.pdf',
	},
	bp_cb_purview: {
		label: 'Copilot Business + Business Premium + Purview',
		fileName:
			'Copilot Business + Business Premium + Purview Suite for Business Premium.pdf',
	},
	bp_defender: {
		label: 'Business Premium + Defender',
		fileName: 'Business Premium + Defender Suite for Business Premium.pdf',
	},
	bp_purview: {
		label: 'Business Premium + Purview',
		fileName: 'Business Premium + Purview Suite for Business Premium.pdf',
	},
	bp_defender_purview: {
		label: 'Business Premium + Defender + Purview',
		fileName:
			'Business Premium + Defender Suite for Business Premium + Purview Suite for Business Premium.pdf',
	},
};

/** Build a sales-enablement PDF URL from a blob/CDN base and file name. */
export function buildSalesEnablementPdfUrl(
	baseUrl: string,
	fileName: string,
): string {
	return `${baseUrl.replace(/\/$/, '')}/${encodeURIComponent(fileName)}`;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Explore resources to improve technical readiness
 * ──────────────────────────────────────────────────────────────────────── */

export const TECH_READINESS_COPILOT: readonly ExternalLink[] = [
	{
		label: 'Copilot technical overview presentation',
		url: 'https://microsoftpartners.microsoft.com/Downloads/?filename=abs/unprotected/M365-Copilot-technical-overview.pptx',
	},
	{
		label: 'Copilot technical readiness guide',
		url: 'https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fadoption.microsoft.com%2Ffiles%2Fcopilot%2F4_TechnicalReadinessGuide_Microsoft365Copilot.pptx&wdOrigin=BROWSELINK',
	},
];

export const TECH_READINESS_PURVIEW: readonly ExternalLink[] = [
	{
		label: 'Manage insider risk in Microsoft 365 learning path',
		url: 'https://learn.microsoft.com/en-us/training/paths/m365-compliance-insider/',
	},
	{
		label: 'Compliance learning paths',
		url: 'https://learn.microsoft.com/en-us/training/paths/describe-capabilities-of-microsoft-compliance-solutions/',
	},
	{
		label: 'Purview and Priva learning path',
		url: 'https://learn.microsoft.com/en-us/training/paths/purview-ninja-safeguard-data/',
	},
	{
		label: 'Purview Data Loss Preventions ninja training',
		url: 'https://aka.ms/DLPNinja',
	},
	{
		label: 'Purview eDiscovery ninja training',
		url: 'https://techcommunity.microsoft.com/blog/microsoftsecurityandcompliance/become-a-microsoft-purview-ediscovery-ninja/2793108',
	},
];

export const TECH_READINESS_DEFENDER: readonly ExternalLink[] = [
	{
		label: 'Microsoft Defender learning path',
		url: 'https://learn.microsoft.com/en-us/training/defender/',
	},
	{
		label: 'Microsoft Defender XDR learning path',
		url: 'https://learn.microsoft.com/en-us/training/modules/describe-threat-protection-with-microsoft-365-defender/',
	},
	{
		label: 'Additional training resources',
		url: 'https://learn.microsoft.com/en-us/defender/',
	},
];

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Additional implementation and adoption resources
 * ──────────────────────────────────────────────────────────────────────── */

export const ADOPTION_COPILOT: readonly ExternalLink[] = [
	{
		label:
			'User enablement tools and templates: Programs; prompting guides and packs; Training handouts; Lunch and learn courses',
		url: 'https://adoption.microsoft.com/en-us/copilot/user-engagement-tools-and-templates/',
	},
	{
		label: 'Copilot analytics risk and compliance discussion guide',
		url: 'https://aka.ms/Copilot/RiskComplianceDiscussionGuide',
	},
	{
		label: 'Building first agent in minutes',
		url: 'https://adoption.microsoft.com/files/copilot/AgentBuilderQuickStart.pdf',
	},
	{
		label: 'Agent governance',
		url: 'https://adoption.microsoft.com/files/customer-hub/Customer-Hub_Agent-governance.pptx',
	},
];

export const ADOPTION_PURVIEW_TOP: ExternalLink = {
	label:
		'Microsoft Security adoption guide: A practical handbook to securing data with Purview',
	url: 'https://adoption.microsoft.com/en-us/microsoft-security/purview/',
};

export const ADOPTION_PURVIEW_INTERACTIVE_GUIDES: readonly ExternalLink[] = [
	{
		label: 'Data Loss Protection',
		url: 'https://mslearn.cloudguides.com/en-us/guides/Apply%20Microsoft%20Endpoint%20DLP%20policies%20to%20devices',
	},
	{
		label: 'Information and Rights Management',
		url: 'https://mslearn.cloudguides.com/en-us/guides/Identify%20and%20take%20action%20on%20insider%20risks%20with%20Insider%20Risk%20Management',
	},
	{
		label: 'Adaptive Protection',
		url: 'https://mslearn.cloudguides.com/guides/Mitigate%20risks%20with%20Adaptive%20Protection%20in%20Microsoft%20Purview',
	},
	{
		label: 'eDiscovery',
		url: 'https://mslearn.cloudguides.com/guides/Get%20started%20with%20Microsoft%20Purview%20eDiscovery',
	},
];

export const ADOPTION_PURVIEW_BOTTOM: readonly ExternalLink[] = [
	{
		label: 'Clickthrough demos',
		url: 'https://app.highlights.guide/gallery?products=microsoft%20purview',
	},
	{
		label: 'Additional implementation and adoption resources',
		url: 'https://adoption.microsoft.com/en-us/microsoft-security/purview/?role=developer',
	},
];

export const ADOPTION_DEFENDER: readonly ExternalLink[] = [
	{
		label: 'Microsoft Security adoption guide',
		url: 'https://aka.ms/security_adoption_guide',
	},
];

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Execute Ready to Use Campaign
 *
 * The app currently wraps these in an Outlook SafeLink (tenant-specific,
 * contains a sender address + expiring tokens). The real destinations are the
 * aka.ms short links below — stored unwrapped here so the catalog stays clean
 * and portable.
 * ──────────────────────────────────────────────────────────────────────── */

export const READY_TO_USE_CAMPAIGN_LINKS: readonly ExternalLink[] = [
	{ label: 'PMC campaign', url: 'https://aka.ms/CopilotBusinessSMB_PMC' },
	{ label: 'PMC Pro campaign', url: 'https://aka.ms/CopilotBusinessSMB' },
];

/* ─────────────────────────────────────────────────────────────────────────
 * Section: Security e-mail campaign curation
 *
 * The shared security e-mail campaign (`SECURITY_EMAIL_CAMPAIGN` in
 * `gtm-manifest`) carries 11 `.oft` files. Defender surfaces e-mails 1–7;
 * Purview surfaces e-mails 8–11, renumbered 1–4 for the Purview context via the
 * label overrides below. Single source of truth for both the proposal UI and
 * the resource catalog. Pure data only.
 * ──────────────────────────────────────────────────────────────────────── */

/** Defender campaign = e-mails 1–7. */
export const DEFENDER_EMAIL_FILES: ReadonlySet<string> = new Set([
	'E-mail_1_Elevate security and compliance in this new world.oft',
	'E-mail_2_Elevate threat protection at SMB cost.oft',
	'E-mail_3_Prevent identity access risks in a connected world.oft',
	'E-mail_4_Prevent the risk of advanced identity-based attacks.oft',
	'E-mail_5_Prevent the risk of ransomware attacks across endpoints network.oft',
	'E-mail_6_Prevent advanced phishing and email threats.oft',
	'E-mail_7_Prevent the risk from shadow cloud and AI applications.oft',
]);

/** Purview campaign = e-mails 8–11, renumbered for the Purview context. */
export const PURVIEW_EMAIL_LABEL_OVERRIDES: Record<string, string> = {
	'E-mail_8_Unlock the power and promise of AI.oft':
		'E-mail 1 – Unlock the power and promise of AI',
	'E-mail_9_Prevent the risk of data leak in the age of AI.oft':
		'E-mail 2 – Prevent data leak in the age of AI',
	'E-mail_10_Prevent the risk of data oversharing in the age of AI.oft':
		'E-mail 3 – Prevent data oversharing in the age of AI',
	'E-mail_11_Prevent the risk of non-compliance in the age of AI.oft':
		'E-mail 4 – Prevent non-compliance in the age of AI',
};

/** Purview campaign file names (derived from {@link PURVIEW_EMAIL_LABEL_OVERRIDES}). */
export const PURVIEW_EMAIL_FILES: ReadonlySet<string> = new Set(
	Object.keys(PURVIEW_EMAIL_LABEL_OVERRIDES),
);
