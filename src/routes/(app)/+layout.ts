import { error, redirect } from '@sveltejs/kit';
import { toApiError } from '#lib/api/errors.ts';
import { session } from '#lib/features/auth/session.svelte.ts';
import type { LayoutLoad } from './$types.ts';

/** Garde : toute page de la console exige une session (sauf si le backend n'a pas de clé admin). */
export const load: LayoutLoad = async ({ url }) => {
	if (session.status === 'unknown') {
		try {
			await session.refresh();
		} catch (e) {
			const err = toApiError(e);
			error(err.unreachable ? 503 : err.status || 500, err.message);
		}
	}
	if (session.status === 'anonymous') {
		redirect(307, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	}
};
