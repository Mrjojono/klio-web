<script lang="ts">
	import 'leaflet/dist/leaflet.css';
	import type { FeatureCollection, MultiPolygon } from 'geojson';
	import type { CircleMarker, LayerGroup, Map as LeafletMap } from 'leaflet';
	import { onMount } from 'svelte';
	import { formatInt, formatPercent } from '#lib/utils/format.ts';
	import countriesUrl from '../map/countries.json?url';
	import type { LiveClick } from '#lib/features/live/live.svelte.ts';
	import { liveAt, placeName, toMarkers, type LatLng, type Places } from '../map/places.ts';

	/** Carte des clics. Le fond est servi par la console : aucune requête vers un service de tuiles. */
	let { data, onselect, live = null }: {
		data: Places;
		onselect: (place: Places['places'][number]) => void;
		/** Derniers clics en direct, du plus récent au plus ancien ; null : direct coupé. */
		live?: LiveClick[] | null;
	} = $props();
	const following = $derived(live !== null);
	const PULSE_MS = 4_000;

	type Countries = FeatureCollection<MultiPolygon, { code: string | null; center: LatLng }>;
	let box: HTMLDivElement;
	let ready = $state.raw<{ L: typeof import('leaflet'); map: LeafletMap; circles: LayerGroup; centers: Map<string, LatLng> } | null>(null);
	let failed = $state(false);

	onMount(() => {
		let map: LeafletMap | undefined;
		let gone = false;
		(async () => {
			const [L, res] = await Promise.all([import('leaflet').then((m) => m.default ?? m), fetch(countriesUrl)]);
			if (!res.ok) throw new Error(`Map outlines: ${res.status}`);
			const countries = (await res.json()) as Countries;
			if (gone) return;
			map = L.map(box, {
				center: [25, 10],
				zoom: 1,
				zoomSnap: 0.5,
				minZoom: 0.5,
				maxZoom: 7,
				maxBounds: [[-85, -200], [85, 200]],
				// La page doit continuer à défiler sous la souris ou le doigt : zoom par les boutons, le double clic ou à deux doigts.
				scrollWheelZoom: false,
				dragging: !L.Browser.mobile
			});
			map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noreferrer">Leaflet</a>');
			map.attributionControl.addAttribution('Natural Earth');
			map.attributionControl.addAttribution('<a href="https://db-ip.com" target="_blank" rel="noreferrer">IP geolocation by DB-IP</a>');
			L.geoJSON(countries, { interactive: false, style: { className: 'country' } }).addTo(map);
			const centers = new Map(countries.features.flatMap((f) => (f.properties.code ? [[f.properties.code, f.properties.center] as const] : [])));
			ready = { L, map, circles: L.layerGroup().addTo(map), centers };
		})().catch(() => (failed = true));
		return () => {
			gone = true;
			map?.remove();
		};
	});

	/** Le nom d'une ville vient d'une base externe : toujours du texte, jamais du HTML. */
	function tooltip(name: string, detail: string) {
		const el = document.createElement('div');
		const strong = document.createElement('strong');
		strong.textContent = name;
		el.append(strong, document.createElement('br'), detail);
		return el;
	}

	$effect(() => {
		if (!ready) return;
		const { L, map, circles, centers } = ready;
		const markers = toMarkers(data.places, centers);
		const total = Math.max(1, data.located + data.unlocated);
		circles.clearLayers();
		for (const m of markers) {
			const detail = `${formatInt(m.place.clicks)} clicks · ${formatPercent(m.place.clicks / total)}${m.countryOnly ? ' · city unknown' : ''}`;
			const circle: CircleMarker = L.circleMarker(m.at, { radius: m.radius, className: m.countryOnly ? 'clicks country-only' : 'clicks' });
			circle.bindTooltip(tooltip(placeName(m.place), detail), { direction: 'top' }).on('click', () => onselect(m.place)).addTo(circles);
		}
		// En direct, un clic peut venir de n'importe où : le monde entier reste visible.
		if (markers.length && !following) map.fitBounds(L.latLngBounds(markers.map((m) => m.at)), { padding: [40, 40], maxZoom: 4, animate: false });
		else map.setView([25, 10], 1, { animate: false });
	});

	const shown = new WeakSet<LiveClick>();
	$effect(() => {
		if (!ready || !live) return;
		const { L, map, centers } = ready;
		for (const e of live) {
			if (shown.has(e)) break;
			shown.add(e);
			const at = liveAt(e, centers);
			if (!at) continue;
			const pulse = L.circleMarker(at, { radius: 9, className: 'pulse', interactive: false }).addTo(map);
			setTimeout(() => pulse.remove(), PULSE_MS);
		}
	});
</script>

{#if failed}<p class="muted">The map could not be loaded. The same figures are in the Countries and Cities lists.</p>{/if}
<div class="map" class:failed bind:this={box} role="region" aria-label="Map of clicks. The same figures are in the Countries and Cities lists."></div>

<style>
	p { margin: 0; font-size: 14px; }
	/* isolation : les couches de Leaflet (z-index 400 et plus) restent sous les menus de la page. */
	.map { height: 380px; isolation: isolate; font: inherit; background: var(--surface); border-radius: var(--radius-sm); }
	.map.failed { display: none; }
	.map:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
	.map :global(.country) { fill: var(--stone-tint); fill-opacity: 1; stroke: var(--surface); stroke-width: 1; }
	.map :global(.clicks) { fill: var(--teal); fill-opacity: 0.6; stroke: var(--surface); stroke-width: 2; stroke-opacity: 1; }
	.map :global(.clicks:hover) { fill-opacity: 0.85; }
	.map :global(.country-only) { fill-opacity: 0.25; stroke: var(--teal); stroke-width: 1.5; stroke-dasharray: 4 3; }
	.map :global(.pulse) { fill: var(--linen-ink); fill-opacity: 0.9; stroke: var(--surface); stroke-width: 2; transform-box: fill-box; transform-origin: center; animation: pulse 4s ease-out both; }
	@keyframes -global-pulse { 0% { transform: scale(0.2); } 10% { transform: scale(1.5); } 25%, 70% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
	@media (prefers-reduced-motion: reduce) { .map :global(.pulse) { animation: none; } }
	.map :global(.leaflet-tooltip) { padding: 8px 12px; font-size: 12px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); box-shadow: 0 4px 14px rgb(0 0 0 / 8%); }
	.map :global(.leaflet-tooltip::before) { display: none; }
	.map :global(.leaflet-bar) { border: 1px solid var(--border); box-shadow: none; }
	.map :global(.leaflet-bar a) { color: var(--ink); background: var(--surface); border-color: var(--border); }
	.map :global(.leaflet-bar a:hover) { background: var(--hover); }
	.map :global(.leaflet-control-attribution) { font-size: 11px; color: var(--muted); background: var(--surface); }
	.map :global(.leaflet-control-attribution a) { color: var(--muted); }
	@media (max-width: 640px) { .map { height: 280px; } }
</style>
