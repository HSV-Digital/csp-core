/**
 * Upload guardrail constants shared by the web uploader and the API.
 *
 * These are pure rules only — the actual file reading / multer interceptor /
 * `BadRequestException` wiring stays in each app. Apps call
 * {@link isAllowedUploadFilename} / {@link isWithinUploadSizeLimit} to enforce
 * the same limits client- and server-side.
 */

/** Maximum accepted upload size: 50 MB. */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

/** File extensions accepted for subscription uploads (lower-case, no dot). */
export const ALLOWED_UPLOAD_EXTENSIONS: readonly string[] = ['csv', 'xlsx', 'xls'];

/** `accept` attribute value for an `<input type="file">`. */
export const UPLOAD_ACCEPT_ATTRIBUTE = '.csv,.xlsx,.xls';

/** Lower-cased extension of a filename, or `''` when there is none. */
export function getFileExtension(filename: string): string {
	const ext = filename.split('.').pop()?.toLowerCase();
	return ext && ext !== filename.toLowerCase() ? ext : '';
}

/** True when `filename` has an allowed upload extension. */
export function isAllowedUploadFilename(filename: string): boolean {
	const ext = getFileExtension(filename);
	return ext.length > 0 && ALLOWED_UPLOAD_EXTENSIONS.includes(ext);
}

/** True when `size` (bytes) is within {@link MAX_UPLOAD_BYTES}. */
export function isWithinUploadSizeLimit(size: number): boolean {
	return Number.isFinite(size) && size >= 0 && size <= MAX_UPLOAD_BYTES;
}

/** Combined guardrail check: allowed extension AND within size limit. */
export function isAllowedUploadFile(file: {
	originalname?: string;
	name?: string;
	size?: number;
}): boolean {
	const filename = file.originalname ?? file.name ?? '';
	if (!isAllowedUploadFilename(filename)) return false;
	if (file.size !== undefined && !isWithinUploadSizeLimit(file.size)) {
		return false;
	}
	return true;
}
