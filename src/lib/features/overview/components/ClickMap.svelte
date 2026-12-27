<script lang="ts">
	import type { FeatureCollection, MultiPolygon } from 'geojson';
	import type { GeoJSONSource, Map as GlMap, MapLayerMouseEvent, Marker, Popup } from 'maplibre-gl';
	import { onMount, untrack } from 'svelte';
	import type { LiveClick } from '#lib/features/live/live.svelte.ts';
	import { formatInt, formatPercent } from '#lib/utils/format.ts';
	import countriesUrl from '../map/countries.json?url';
	import { areaBounds, formatArea, parseArea, type Tool } from '../map/area.ts';
	import { credits } from '../credits.ts';
	import { draw } from '../map/draw.ts';
	import { byCountry, frame, liveAt, located, placeName, type CountryShape, type LngLat, type Place, type Places, type Row } from '../map/places.ts';

	/** Carte des clics. Fond, villes et polices viennent de la console : aucune requête vers un service de cartes. */
	let { data, country, city, onselect, live = null, focus = null, onshapes, area = '', tool = null, onarea, view = 'circles', page = false, spots = [] }: {
		data: Places;
		/** Pays et ville filtrés sur la page : la carte s'y place. */
		country?: string;
		city?: string;
		onselect: (place: Place) => void;
		/** Derniers clics en direct, du plus récent au plus ancien ; null : direct coupé. */
		live?: LiveClick[] | null;
		/** Ligne survolée dans la liste voisine. */
		focus?: Row | null;
		onshapes?: (shapes: Map<string, CountryShape>) => void;
		/** Zone affichée, et outil de dessin en cours. */
		area?: string;
		tool?: Tool | null;
		onarea?: (area: string) => void;
		view?: 'circles' | 'heat';
		/** Carte en pleine page. */
		page?: boolean;
		/** Endroits réels des QR codes. */
		spots?: { name: string; latitude: number; longitude: number }[];
	} = $props();
	const following = $derived(live !== null);
	const PULSE_MS = 4_000;

	type Countries = FeatureCollection<MultiPolygon, { code: string | null; center: LngLat; bbox: CountryShape['bbox'] }>;
	type Gl = { map: GlMap; shapes: Map<string, CountryShape>; popup: Popup; Marker: typeof Marker; tools: typeof import('../map/map.ts') };
	let box: HTMLDivElement;
	let gl = $state.raw<Gl | null>(null);
	let failed = $state(false);
	let framed = '';
	let note = $state('');

	const countries = $derived(new Map(byCountry(data.places).map((p) => [p.countryCode ?? '', p])));
	const cities = $derived(located(data.places));
	const total = $derived(Math.max(1, data.located + data.unlocated));
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	onMount(() => {
		let map: GlMap | undefined;
		let gone = false;
		(async () => {
			const [tools, lib, res] = await Promise.all([import('../map/map.ts'), import('maplibre-gl'), fetch(countriesUrl)]);
			if (!res.ok) throw new Error(`Map outlines: ${res.status}`);
			const outlines = (await res.json()) as Countries;
			if (gone) return;
			// Le fichier donne [latitude, longitude].
			const shapes = new Map(outlines.features.flatMap(({ properties: p }) => (p.code ? [[p.code, { center: [p.center[1], p.center[0]] as LngLat, bbox: p.bbox }] as const] : [])));
			map = tools.createMap(box, outlines, page, credits(data.sources));
			map.getCanvas().setAttribute('aria-label', 'Interactive map: arrow keys to move, + and - to zoom');
			await map.once('load');
			if (gone) return;
			const popup = new lib.Popup({ closeButton: false, closeOnClick: false, offset: 10, maxWidth: '260px' });
			gl = { map, shapes, popup, Marker: lib.Marker, tools };
			onshapes?.(shapes);
			listen(gl);
		})().catch(() => (failed = true));
		return () => {
			gone = true;
			map?.remove();
		};
	});

	/** Le nom d'une ville vient d'une base externe : toujours du texte, jamais du HTML. */
	function label({ popup, map }: Gl, at: LngLat, name: string, detail: string) {
		const el = document.createElement('div');
		const strong = document.createElement('strong');
		strong.textContent = name;
		el.append(strong, document.createElement('br'), detail);
		popup.setLngLat(at).setDOMContent(el).addTo(map);
	}
	const share = (clicks: number) => `${formatInt(clicks)} ${clicks === 1 ? 'click' : 'clicks'} · ${formatPercent(clicks / total)}`;
	const countryName = (code: string) => new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;

	let hovered: string | null = null;
	function outline(map: GlMap, code: string | null) {
		if (code === hovered) return;
		if (hovered) map.setFeatureState({ source: 'countries', id: hovered }, { hover: false });
		if (code) map.setFeatureState({ source: 'countries', id: code }, { hover: true });
		hovered = code;
	}

	function listen(ready: Gl) {
		const { map, popup } = ready;
		const under = (e: MapLayerMouseEvent | { point: MapLayerMouseEvent['point'] }) => map.queryRenderedFeatures(e.point, { layers: ['places', 'countries'] })[0];
		map.on('mousemove', (e) => {
			if (tool) return;
			const hit = under(e);
			const p = hit?.properties;
			const code = hit?.layer.id === 'countries' ? ((p?.code as string | null) ?? null) : null;
			outline(map, code);
			map.getCanvas().style.cursor = hit?.layer.id === 'places' || (code && countries.has(code)) ? 'pointer' : '';
			if (hit?.layer.id === 'places') {
				const at = (hit.geometry as GeoJSON.Point).coordinates as LngLat;
				if (p!.cluster) return label(ready, at, `${formatInt(p!.point_count)} cities`, `${share(p!.clicks)} · click to zoom in`);
				const place = data.places[p!.id as number];
				if (place) return label(ready, at, placeName(place), share(place.clicks));
			}
			if (code) return label(ready, [e.lngLat.lng, e.lngLat.lat], countries.get(code)?.country ?? countryName(code), countries.has(code) ? share(countries.get(code)!.clicks) : 'No clicks');
			popup.remove();
		});
		map.on('mouseout', () => {
			outline(map, null);
			popup.remove();
		});
		map.on('click', async (e) => {
			if (tool) return;
			const hit = under(e);
			if (!hit) return;
			if (hit.layer.id === 'countries') {
				const place = countries.get(hit.properties.code);
				return place && onselect(place);
			}
			if (!hit.properties.cluster) {
				const place = data.places[hit.properties.id as number];
				return place && onselect(place);
			}
			const zoom = await (map.getSource('places') as GeoJSONSource).getClusterExpansionZoom(hit.properties.cluster_id);
			map.easeTo({ center: (hit.geometry as GeoJSON.Point).coordinates as LngLat, zoom: zoom + 0.3, animate: !calm() });
		});
	}

	// Chiffres : couleur des pays et cercles des villes.
	$effect(() => {
		if (!gl) return;
		const { map, tools } = gl;
		const most = Math.max(1, ...[...countries.values()].map((p) => p.clicks));
		map.removeFeatureState({ source: 'countries' });
		hovered = null;
		for (const [code, p] of countries) if (code) map.setFeatureState({ source: 'countries', id: code }, { heat: Math.max(0.05, Math.sqrt(p.clicks / most)) });
		tools.setMax(map, Math.max(1, ...cities.map((c) => c.clicks)));
		(map.getSource('places') as GeoJSONSource).setData({
			type: 'FeatureCollection',
			features: cities.map((c) => ({ type: 'Feature', properties: { id: c.id, clicks: c.clicks }, geometry: { type: 'Point', coordinates: c.at } }))
		});
		const top = Math.max(1, ...cities.map((c) => c.clicks));
		(map.getSource('spots') as GeoJSONSource).setData({
			type: 'FeatureCollection',
			features: cities.map((c) => ({ type: 'Feature', properties: { weight: Math.sqrt(c.clicks / top) }, geometry: { type: 'Point', coordinates: c.at } }))
		});
	});

	$effect(() => {
		if (!gl) return;
		(gl.map.getSource('qr') as GeoJSONSource).setData({
			type: 'FeatureCollection',
			features: spots.map((s) => ({ type: 'Feature', properties: { name: s.name }, geometry: { type: 'Point', coordinates: [s.longitude, s.latitude] } }))
		});
	});
	$effect(() => {
		if (gl) gl.tools.setView(gl.map, view);
	});

	const outlineArea = (points: LngLat[]): FeatureCollection =>
		points.length ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...points, points[0]!]] } }] } : { type: 'FeatureCollection', features: [] };
	$effect(() => {
		if (gl) (gl.map.getSource('area') as GeoJSONSource).setData(outlineArea(parseArea(area)));
	});
	$effect(() => {
		if (!gl || !tool) return;
		const { map, popup } = gl;
		const source = map.getSource('area') as GeoJSONSource;
		popup.remove();
		outline(map, null);
		const kept = parseArea(untrack(() => area));
		const stop = draw(
			map,
			tool,
			(points, text) => {
				note = text;
				source.setData(outlineArea(points.length ? points : kept));
			},
			(points) => onarea?.(formatArea(points))
		);
		return () => {
			note = '';
			stop();
			source.setData(outlineArea(parseArea(untrack(() => area))));
		};
	});

	/** Partie du monde visible à l'écran, comme zone : la sélection sans souris. */
	export function visibleArea(): string {
		if (!gl) return '';
		const b = gl.map.getBounds();
		return formatArea([[b.getWest(), b.getNorth()], [b.getEast(), b.getNorth()], [b.getEast(), b.getSouth()], [b.getWest(), b.getSouth()]]);
	}

	// Cadrage : la ville filtrée, le pays filtré, sinon les pays qui ont des clics. Seulement quand le
	// lieu change : un autre filtre ne déplace pas la carte sous les yeux.
	$effect(() => {
		if (!gl) return;
		const { map, shapes, tools } = gl;
		const key = [country, city, following, countries.size > 0].join('|');
		if (key === framed) return;
		const first = !framed;
		const animate = !first && !calm();
		framed = key;
		const drawn = first ? parseArea(untrack(() => area)) : [];
		if (drawn.length) return void map.fitBounds(areaBounds(drawn), { padding: 60, maxZoom: 7, animate: false });
		const spot = city ? cities[0] : undefined;
		if (spot) return void map.flyTo({ center: spot.at, zoom: 7, animate });
		// En direct sans filtre, un clic peut venir de n'importe où : le monde entier reste visible.
		const box = country || !following ? frame([...countries.keys()], shapes) : null;
		map.fitBounds(box ?? tools.WORLD, { padding: 36, maxZoom: country ? 7 : 4, animate });
	});

	// Survol d'une ligne de la liste.
	$effect(() => {
		if (!gl) return;
		const { map, popup } = gl;
		const at = focus?.at;
		outline(map, focus && focus.place.latitude == null ? focus.place.countryCode : null);
		(map.getSource('focus') as GeoJSONSource).setData(at && focus.place.latitude != null ? { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: at } } : gl.tools.EMPTY);
		if (focus && at) label(gl, at, placeName(focus.place), share(focus.clicks));
		else popup.remove();
	});

	const shown = new WeakSet<LiveClick>();
	$effect(() => {
		if (!gl || !live) return;
		for (const e of live) {
			if (shown.has(e)) break;
			shown.add(e);
			const at = liveAt(e, gl.shapes);
			if (!at) continue;
			const element = document.createElement('div');
			element.append(Object.assign(document.createElement('span'), { className: 'pulse' }));
			element.style.pointerEvents = 'none';
			const pulse = new gl.Marker({ element }).setLngLat(at).addTo(gl.map);
			setTimeout(() => pulse.remove(), PULSE_MS);
		}
	});
</script>

{#if failed}<p class="muted">The map could not be loaded: it needs WebGL. The same figures are in the list.</p>{/if}
{#if note}<p class="note" role="status">{note}</p>{/if}
<div class="map" class:page class:failed bind:this={box} role="region" aria-label="Map of clicks. The same figures are in the list next to it." aria-busy={!gl && !failed}></div>

<style>
	p { margin: 0; font-size: 14px; }
	.map { height: 460px; isolation: isolate; font: inherit; background: var(--surface); border-radius: var(--radius-sm); overflow: hidden; }
	.map.page { height: 100%; border-radius: 0; }
	.map.failed { display: none; }
	.note { position: absolute; z-index: 2; top: 16px; left: 50%; translate: -50% 0; padding: 6px 12px; font-size: 13px; background: var(--surface); border: 1px solid var(--border); border-radius: 999px; }
	.map :global(.maplibregl-canvas:focus-visible) { outline: 2px solid var(--teal); outline-offset: -2px; }
	.map :global(.pulse) { display: block; width: 18px; height: 18px; border-radius: 50%; background: var(--red); border: 2px solid var(--surface); animation: pulse 4s ease-out both; }
	@keyframes -global-pulse { 0% { transform: scale(0.2); } 10% { transform: scale(1.5); } 25%, 70% { transform: scale(1); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
	@media (prefers-reduced-motion: reduce) { .map :global(.pulse) { animation: none; } }
	/* La bulle laisse passer la souris : sinon elle clignote et bloque le clic sur la carte. */
	.map :global(.maplibregl-popup), .map :global(.maplibregl-popup-content) { pointer-events: none; }
	.map :global(.maplibregl-popup-content) { padding: 8px 12px; font: 12px/1.5 var(--font-sans); color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); box-shadow: 0 4px 14px rgb(0 0 0 / 8%); }
	.map :global(.maplibregl-popup-tip) { display: none; }
	.map :global(.maplibregl-ctrl-group) { border: 1px solid var(--border); background: var(--surface); box-shadow: none; }
	.map :global(.maplibregl-ctrl-attrib) { font-size: 11px; color: var(--ink-soft); background: var(--surface); }
	.map :global(.maplibregl-ctrl-attrib a) { color: var(--ink-soft); }
	@media (max-width: 640px) { .map:not(.page) { height: 320px; } }
</style>
