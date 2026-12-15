import createClient, { type Middleware } from 'openapi-fetch';
import { ApiError } from './errors.ts';
import type { paths } from './schema.ts';
import { currentWorkspace } from './workspace.ts';

type Unauthorized = () => void;
let onUnauthorized: Unauthorized = () => {};

/** Appelée par la session : redirige vers /login quand le cookie a expiré. */
export function setUnauthorizedHandler(handler: Unauthorized) {
	onUnauthorized = handler;
}

const csrf: Middleware = {
	onRequest({ request }) {
		// Exigé par le backend pour toute écriture authentifiée par cookie (anti-CSRF).
		request.headers.set('X-Requested-With', 'klio-web');
		// Workspace visé ; le backend vérifie l'appartenance (404 sinon).
		const workspace = currentWorkspace();
		if (workspace) request.headers.set('X-Klio-Workspace', workspace);
		return request;
	},
	onResponse({ response, request }) {
		if (response.status === 401 && !request.url.includes('/api/auth/')) onUnauthorized();
		return response;
	}
};

export const api = createClient<paths>({ baseUrl: '', credentials: 'same-origin' });
api.use(csrf);

type Result<T> = { data?: T; error?: unknown; response: Response };

/** Transforme le résultat d'openapi-fetch en données, ou lève une ApiError. */
export async function unwrap<T>(call: Promise<Result<T>>): Promise<T> {
	let result: Result<T>;
	try {
		result = await call;
	} catch (e) {
		throw ApiError.network(e);
	}
	if (result.error !== undefined || !result.response.ok) {
		throw ApiError.from(result.response.status, result.error);
	}
	return result.data as T;
}
