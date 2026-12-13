import { toApiError, type ApiError } from '#lib/api/errors.ts';

/**
 * Charge des données et se recharge quand les valeurs réactives lues par `load`
 * (avant son premier `await`) changent. Les réponses périmées sont ignorées.
 *
 *   const links = resource(() => listLinks({ q: search }));
 *   {#if links.loading} … {:else if links.error} … {:else} {links.data} {/if}
 *   link.set(await updateLink(…));   // après une modification
 */
export function resource<T>(load: () => Promise<T>) {
	let data = $state<T | undefined>();
	let error = $state<ApiError | null>(null);
	let loading = $state(true);
	let run = 0;

	async function fetchData() {
		const current = ++run;
		loading = true;
		error = null;
		try {
			const value = await load();
			if (current === run) data = value;
		} catch (e) {
			if (current === run) error = toApiError(e);
		} finally {
			if (current === run) loading = false;
		}
	}

	$effect(() => {
		fetchData();
	});

	return {
		get data() {
			return data;
		},
		get error() {
			return error;
		},
		get loading() {
			return loading;
		},
		reload: fetchData,
		/** Remplace les données localement (réponse d'une modification) sans recharger. */
		set(value: T) {
			data = value;
		}
	};
}
