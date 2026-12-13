import { toApiError, type ApiError } from '#lib/api/errors.ts';

type PageOf<T> = { items: T[]; nextCursor: string | null };

/**
 * Liste paginée par curseur (format de toutes les listes de l'API Klio).
 * Repart de zéro quand les valeurs réactives lues par `load` changent (filtres, recherche).
 *
 *   const links = paged((cursor) => listLinks({ q: search.current, cursor }));
 *   {#each links.items as link} … {/each}  <button onclick={links.more}>Load more</button>
 */
export function paged<T>(load: (cursor?: string) => Promise<PageOf<T>>) {
	let items = $state<T[]>([]);
	let cursor = $state<string | null>(null);
	let loading = $state(true);
	let error = $state<ApiError | null>(null);
	let run = 0;

	async function fetchPage(reset: boolean) {
		const current = reset ? ++run : run;
		loading = true;
		error = null;
		try {
			const page = await load(reset ? undefined : (cursor ?? undefined));
			if (current !== run) return;
			items = reset ? page.items : [...items, ...page.items];
			cursor = page.nextCursor;
		} catch (e) {
			if (current === run) error = toApiError(e);
		} finally {
			if (current === run) loading = false;
		}
	}

	$effect(() => {
		fetchPage(true);
	});

	return {
		get items() {
			return items;
		},
		get loading() {
			return loading;
		},
		get error() {
			return error;
		},
		get hasMore() {
			return cursor != null;
		},
		more: () => fetchPage(false),
		reload: () => fetchPage(true)
	};
}
