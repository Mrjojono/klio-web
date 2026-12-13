import type { HandleClientError } from '@sveltejs/kit/hooks';

/** Erreurs inattendues côté navigateur : journalisées ; SvelteKit garde son message neutre. */
export const handleError: HandleClientError = ({ error }) => {
	console.error(error);
};
