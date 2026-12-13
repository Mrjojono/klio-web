import { redirect } from '@sveltejs/kit';
import { session } from '#lib/features/auth/session.svelte.ts';
import type { LayoutLoad } from './$types.ts';

/** Garde : toute page de la console exige une session (sauf si le backend n'a pas de clé admin). */
export const load: LayoutLoad = async ({ url }) => {
	if (session.status === 'unknown') await session.refresh();
	if (session.status === 'anonymous') {
		redirect(307, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	}
};
