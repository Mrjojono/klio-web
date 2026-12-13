/** Erreur renvoyée par l'API Klio : `{ error: { code, message } }`. */
const GATEWAY = new Set([502, 503, 504]);

export class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		message: string,
		readonly details?: unknown
	) {
		super(message);
	}

	get unreachable() {
		return this.code === 'NETWORK';
	}

	static from(status: number, body: unknown): ApiError {
		const err = (body as { error?: { code?: string; message?: string; details?: unknown } })?.error;
		// 502/503/504 sans corps Klio : c'est le proxy qui répond, le backend est arrêté.
		if (!err && GATEWAY.has(status)) return ApiError.network(`HTTP ${status}`);
		// Le backend masque le détail des 500 : on oriente vers ses logs.
		if (err?.code === 'INTERNAL_ERROR') {
			return new ApiError(status, err.code, 'The Klio server hit an error. Check its logs (database, Redis).');
		}
		return new ApiError(status, err?.code ?? `HTTP_${status}`, err?.message ?? 'Request failed', err?.details);
	}

	static network(cause: unknown): ApiError {
		return new ApiError(0, 'NETWORK', 'The Klio server is not responding.', cause);
	}
}

export function toApiError(e: unknown): ApiError {
	return e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN', e instanceof Error ? e.message : String(e));
}
