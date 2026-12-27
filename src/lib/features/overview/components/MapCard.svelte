<script lang="ts">
	import { liveClicks } from '#lib/features/live/live.svelte.ts';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getPlaces } from '../api.ts';
	import { isCurrent, toQuery, type AnalyticsState } from '../filters.ts';
	import { cityShare, placeName, rows, type CountryShape, type Place, type Row } from '../map/places.ts';
	import ClickMap from './ClickMap.svelte';

	/** Suit tous les filtres de la page. Cliquer sur un pays, un cercle ou une ligne filtre la page et rapproche la carte. */
	let { filters, onselect, onworld }: { filters: AnalyticsState; onselect: (place: Place) => void; onworld: () => void } = $props();
	const places = resource(() => getPlaces(toQuery(filters)));

	const MAX_ROWS = 100;
	const country = $derived(filters.dimensions.country);
	const city = $derived(filters.dimensions.city);
	let shapes = $state.raw<Map<string, CountryShape>>(new Map());
	let focus = $state.raw<Row | null>(null);
	const list = $derived(rows(places.data?.places ?? [], country, shapes));
	const most = $derived(Math.max(1, list[0]?.clicks ?? 1));
	const located = $derived(places.data ? cityShare(places.data.places) : 0);

	let follow = $state(false);
	const current = $derived(isCurrent(filters));
	const live = liveClicks(() => {
		if (!follow || !current) return null;
		const { includeBots, folderId, campaignId, linkId, dimensions } = filters;
		return { includeBots: String(includeBots), folderId, campaignId, linkId, ...dimensions };
	});
	const latest = $derived(live.items[0]);
</script>

<Card title="Map">
	{#snippet actions()}{#if current}<Checkbox label="Live clicks" bind:checked={follow} />{/if}{/snippet}
	{#if places.error}
		<p class="muted">Could not load the map: {places.error.message}</p>
	{:else if places.data}
		<div class="body" class:loading={places.loading} aria-busy={places.loading}>
			<div class="split">
				<div class="view">
					<ClickMap data={places.data} {country} {city} {onselect} {focus} live={follow && current ? live.items : null} onshapes={(s) => (shapes = s)} />
					<div class="legend muted" aria-hidden="true"><span>Fewer clicks</span><i></i><span>More</span><b></b><span>City (a number: several cities, click to zoom)</span></div>
				</div>
				<div class="side">
					<div class="head">
						<strong>{country ? `Cities in ${country}` : 'Countries'}</strong>
						{#if country}<button type="button" class="world" onclick={onworld}>Whole world</button>{/if}
					</div>
					{#if list.length}
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<ol tabindex="0" aria-label={country ? 'Cities by clicks' : 'Countries by clicks'} onmouseleave={() => (focus = null)}>
							{#each list.slice(0, MAX_ROWS) as r (r.key)}
								<li>
									<button type="button" disabled={Boolean(country) && !r.place.city} onmouseenter={() => (focus = r)} onfocus={() => (focus = r)} onblur={() => (focus = null)} onclick={() => { focus = null; onselect(r.place); }}>
										<span class="name">{r.label}</span><span class="num">{formatInt(r.clicks)}</span>
										<span class="bar" style:width="{(r.clicks / most) * 100}%"></span>
									</button>
								</li>
							{/each}
						</ol>
					{:else}
						<p class="muted">No located clicks in this period.</p>
					{/if}
				</div>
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
	.side { min-width: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
	.head { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-height: 28px; }
	.world { min-height: 28px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); font: inherit; font-size: 12px; cursor: pointer; }
	.world:hover { background: var(--hover); }
	ol { list-style: none; margin: 0; padding: 0; max-height: 440px; overflow-y: auto; }
	li button { position: relative; display: flex; justify-content: space-between; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: var(--radius-sm); background: none; font: inherit; text-align: left; cursor: pointer; }
	li button:hover, li button:focus-visible { background: var(--hover); }
	li button:disabled { color: var(--muted); cursor: default; }
	.name { min-width: 0; overflow-wrap: anywhere; }
	.num { font-variant-numeric: tabular-nums; }
	.bar { position: absolute; left: 10px; bottom: 3px; height: 2px; max-width: calc(100% - 20px); border-radius: 1px; background: var(--teal); }
	@media (max-width: 900px) { .split { grid-template-columns: minmax(0, 1fr); } ol { max-height: 240px; } }
	p { margin: 0; font-size: 12px; }
	.live { display: flex; align-items: center; gap: 8px; font-size: 13px; }
	.dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--faint); }
	.dot.on { background: var(--linen-ink); }
</style>
