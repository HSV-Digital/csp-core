/**
 * Geo data shape consumed by {@link isQuebecLocation}. Matches the subset of
 * fields the app's geo-IP lookup returns; the network call itself stays in the
 * consuming app (it reads `process.env` and performs a fetch).
 */
export interface QuebecGeoData {
	countryName?: string | null;
	regionName?: string | null;
}

/**
 * Pure predicate: does this resolved geo location fall within Quebec?
 *
 * Extracted from the app's `resolveQuebecLocale()` so the Quebec→`fr` rule is
 * the single source of truth. The app keeps the FreeIPAPI fetch + timeout +
 * error handling; it passes the resolved `{ countryName, regionName }` here.
 */
export function isQuebecLocation(geoData: QuebecGeoData): boolean {
	if (geoData.countryName?.trim().toLowerCase() !== 'canada') return false;
	const region = geoData.regionName?.trim().toLowerCase();
	return region === 'quebec' || region === 'québec';
}
