import { withWorkspace } from '#lib/api/workspace.ts';
import type { Click } from '#lib/features/links/types.ts';

/** Événement poussé par le backend sur /api/events à chaque clic traité. */
export type LiveClick = { linkId: string; code: string; position?: { latitude: number; longitude: number } | null; click: Click };

/**
 * Flux temps réel des clics (Server-Sent Events). Le cookie de session suffit (même origine).
 * `query` : filtres de /api/events ; null coupe le flux. EventSource se reconnecte seul ;
 * `connected` reflète l'état courant. À appeler dans un composant.
 */
export function liveClicks(query: () => Record<string, string | undefined> | null, max = 30) {
	let items = $state.raw<LiveClick[]>([]);
	let count = $state(0);
	let connected = $state(false);
	// En texte : un objet recréé à l'identique ne relance pas la connexion.
	const search = $derived.by(() => {
		const q = query();
		return q && new URLSearchParams(Object.entries(q).filter((e): e is [string, string] => Boolean(e[1]))).toString();
	});

	$effect(() => {
		items = [];
		count = 0;
		if (search === null) return;
		const source = new EventSource(withWorkspace(`/api/events${search ? `?${search}` : ''}`));
		source.onopen = () => (connected = true);
		source.onerror = () => (connected = false);
		source.addEventListener('click', (e) => {
			const event = JSON.parse((e as MessageEvent<string>).data) as LiveClick;
			items = [event, ...items].slice(0, max);
			count++;
		});
		return () => {
			source.close();
			connected = false;
		};
	});

	return {
		get items() {
			return items;
		},
		/** Clics reçus depuis l'ouverture du flux, y compris ceux sortis de `items`. */
		get count() {
			return count;
		},
		get connected() {
			return connected;
		}
	};
}
