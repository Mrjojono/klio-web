import { error, redirect } from '@sveltejs/kit';
import { toApiError } from '#lib/api/errors.ts';
import { currentWorkspace } from '#lib/api/workspace.ts';
import { session } from '#lib/features/auth/session.svelte.ts';
import type { LayoutLoad } from './$types.ts';

/**
 * Garde : toute page de la console exige une session (sauf si le backend n'a pas de clé admin).
 * Exception : `/` montre l'accueil public aux visiteurs non connectés (voir (focus)/+layout.svelte).
 */
export const load: LayoutLoad = async ({ url }) => {
	const home = url.pathname === '/';
	if (home && session.status === 'unknown' && !currentWorkspace()) {
		// Jamais connecté ici : l'accueil s'affiche sans attendre le backend (qui peut dormir).
		session.refresh().catch(() => {});
		return;
	}
	if (session.status === 'unknown') {
		try {
			await session.refresh();
		} catch (e) {
			const err = toApiError(e);
			error(err.unreachable ? 503 : err.status || 500, err.message);
		}
	}
	if (session.status === 'anonymous' && !home) {
		redirect(307, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	}
};
