<script lang="ts">
	import { liveClicks } from '#lib/features/live/live.svelte.ts';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getPlaces } from '../api.ts';
	import { isCurrent, toQuery, type AnalyticsState } from '../filters.ts';
	import { placeName, type Places } from '../map/places.ts';
	import ClickMap from './ClickMap.svelte';

	/** Suit tous les filtres de la page. Cliquer sur un cercle filtre son pays, et sa ville si elle est connue. */
	let { filters, onselect }: { filters: AnalyticsState; onselect: (place: Places['places'][number]) => void } = $props();
	const places = resource(() => getPlaces(toQuery(filters)));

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
			<ClickMap data={places.data} {onselect} live={follow && current ? live.items : null} />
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
				{#if !places.data.located}No located clicks in this period.{/if}
				{#if places.data.unlocated}{formatInt(places.data.unlocated)} clicks have no known location.{/if}
				{#if places.data.hasMore}Only the {formatInt(places.data.places.length)} busiest places are shown.{/if}
				Positions are estimated from IP addresses: reliable for the country, approximate for the city. Dashed circles: city unknown, placed at the center of the country.
			</p>
		</div>
	{/if}
</Card>

<style>
	.body { display: flex; flex-direction: column; gap: 12px; transition: opacity 0.15s; }
	.loading { opacity: 0.55; }
	p { margin: 0; font-size: 12px; }
	.live { display: flex; align-items: center; gap: 8px; font-size: 13px; }
	.dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--faint); }
	.dot.on { background: var(--linen-ink); }
</style>
