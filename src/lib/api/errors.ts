/** Erreur renvoyée par l'API Klio : `{ error: { code, message } }`. */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		message: string,
		readonly details?: unknown
	) {
		super(message);
	}

	static from(status: number, body: unknown): ApiError {
		const err = (body as { error?: { code?: string; message?: string; details?: unknown } })?.error;
		return new ApiError(status, err?.code ?? `HTTP_${status}`, err?.message ?? 'Request failed', err?.details);
	}

	static network(cause: unknown): ApiError {
		return new ApiError(0, 'NETWORK', 'Klio is unreachable', cause);
	}
}

export function toApiError(e: unknown): ApiError {
	return e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN', e instanceof Error ? e.message : String(e));
}
