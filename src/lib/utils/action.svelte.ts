import { toApiError, type ApiError } from '#lib/api/errors.ts';

/**
 * Enveloppe une action (soumission, suppression…) : état `pending`, dernière erreur,
 * et protection contre le double envoi.
 *
 *   const create = action(createLink);
 *   await create.run(body);  // renvoie le résultat ou undefined en cas d'erreur
 */
export function action<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
	let pending = $state(false);
	let error = $state<ApiError | null>(null);

	return {
		get pending() {
			return pending;
		},
		get error() {
			return error;
		},
		reset() {
			error = null;
		},
		async run(...args: A): Promise<R | undefined> {
			if (pending) return undefined;
			pending = true;
			error = null;
			try {
				return await fn(...args);
			} catch (e) {
				error = toApiError(e);
				return undefined;
			} finally {
				pending = false;
			}
		}
	};
}
