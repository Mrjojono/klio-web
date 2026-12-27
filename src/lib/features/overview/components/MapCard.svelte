<script lang="ts">
	import { liveClicks } from '#lib/features/live/live.svelte.ts';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getPlaces } from '../api.ts';
	import { isCurrent, toQuery, toSearch, type AnalyticsState } from '../filters.ts';
	import { cityShare, placeName, rows, type CountryShape, type Place, type Row } from '../map/places.ts';
	import ClickMap from './ClickMap.svelte';
	import PlaceList from './PlaceList.svelte';

	/** Suit tous les filtres de la page. Cliquer sur un pays, un cercle ou une ligne filtre la page et rapproche la carte. */
	let { filters, onselect, onworld }: { filters: AnalyticsState; onselect: (place: Place) => void; onworld: () => void } = $props();
	const places = resource(() => getPlaces(toQuery(filters)));

	const country = $derived(filters.dimensions.country);
	const city = $derived(filters.dimensions.city);
	let shapes = $state.raw<Map<string, CountryShape>>(new Map());
	let focus = $state.raw<Row | null>(null);
	const list = $derived(rows(places.data?.places ?? [], country, shapes));
	const located = $derived(places.data ? cityShare(places.data.places) : 0);

	let follow = $state(false);
	const current = $derived(isCurrent(filters));
	const live = liveClicks(() => {
		if (!follow || !current) return null;
		const { includeBots, folderId, campaignId, linkId, qrPlaceId, area, dimensions } = filters;
		return { includeBots: String(includeBots), folderId, campaignId, linkId, qrPlaceId, area, ...dimensions };
	});
	const latest = $derived(live.items[0]);
</script>

<Card title="Map">
	{#snippet actions()}
		<div class="actions">
			<a class="open" href="/analytics/map?{toSearch(filters)}">Full-page map and tools</a>
			{#if current}<Checkbox label="Live clicks" bind:checked={follow} />{/if}
		</div>
	{/snippet}
	{#if places.error}
		<p class="muted">Could not load the map: {places.error.message}</p>
	{:else if places.data}
		<div class="body" class:loading={places.loading} aria-busy={places.loading}>
			<div class="split">
				<div class="view">
					<ClickMap data={places.data} {country} {city} area={filters.area} {onselect} {focus} live={follow && current ? live.items : null} onshapes={(s) => (shapes = s)} />
					<div class="legend muted" aria-hidden="true"><span>Fewer clicks</span><i></i><span>More</span><b></b><span>City (a number: several cities, click to zoom)</span></div>
				</div>
				<PlaceList rows={list} {country} {onselect} {onworld} onfocus={(r) => (focus = r)} />
			</div>
			{#if follow && current}
				<p class="live">
					<span class="dot" class:on={live.connected} aria-hidden="true"></span>
					{#if latest}
						<span><strong>{formatInt(live.count)}</strong> new {live.count === 1 ? 'click' : 'clicks'}, not yet in the figures. Latest: {placeName(latest.click)} on <a class="mono" href="/links/{latest.code}">/{latest.code}</a></span>
					{:else}
						<span>{live.connected ? 'Live: new clicks light up on the map as they happen.' : 'Connecting…'}</span>
					{/if}
				</p>
			{/if}
			<p class="muted">
				{#if places.data.located}{Math.round(located * 100)}% of these clicks are located to a city.{/if}
				{#if places.data.unlocated}{formatInt(places.data.unlocated)} clicks have no known location.{/if}
				{#if places.data.hasMore}Only the {formatInt(places.data.places.length)} busiest places are shown.{/if}
				Location comes from the IP address: reliable for the country, but the city can be the internet provider's.
			</p>
		</div>
	{/if}
</Card>

<style>
	.body { display: flex; flex-direction: column; gap: 12px; transition: opacity 0.15s; }
	.loading { opacity: 0.55; }
	.split { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 16px; }
	.view { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
	.legend { display: flex; align-items: center; gap: 8px; font-size: 12px; }
	/* Même dégradé que HEAT dans map.ts. */
	.legend i { width: 90px; height: 8px; border-radius: 4px; background: linear-gradient(90deg, #c5d6d4, #3f5a5c); }
	.legend b { width: 10px; height: 10px; margin-left: 12px; border-radius: 50%; background: var(--linen-ink); }
	.open { font-size: 13px; color: var(--teal); }
	.actions { display: flex; align-items: center; gap: 16px; }
	@media (max-width: 900px) { .split { grid-template-columns: minmax(0, 1fr); } }
	p { margin: 0; font-size: 12px; }
	.live { display: flex; align-items: center; gap: 8px; font-size: 13px; }
	.dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--faint); }
	.dot.on { background: var(--linen-ink); }
</style>
