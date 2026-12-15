import { withWorkspace } from '#lib/api/workspace.ts';
import type { Click } from '#lib/features/links/types.ts';

/** Événement poussé par le backend sur /api/events à chaque clic traité. */
export type LiveClick = { linkId: string; code: string; click: Click };

/**
 * Flux temps réel des clics (Server-Sent Events). Le cookie de session suffit (même origine).
 * EventSource se reconnecte seul ; `connected` reflète l'état courant. À appeler dans un composant.
 */
export function liveClicks(link?: () => string | undefined, max = 30) {
	let items = $state<LiveClick[]>([]);
	let connected = $state(false);

	$effect(() => {
		const ref = link?.();
		items = [];
		const source = new EventSource(withWorkspace(`/api/events${ref ? `?link=${encodeURIComponent(ref)}` : ''}`));
		source.onopen = () => (connected = true);
		source.onerror = () => (connected = false);
		source.addEventListener('click', (e) => {
			const event = JSON.parse((e as MessageEvent<string>).data) as LiveClick;
			items = [event, ...items].slice(0, max);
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
		get connected() {
			return connected;
		}
	};
}
