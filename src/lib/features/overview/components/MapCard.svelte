<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getPlaces } from '../api.ts';
	import { toQuery, type AnalyticsState } from '../filters.ts';
	import type { Places } from '../map/places.ts';
	import ClickMap from './ClickMap.svelte';

	/** Suit tous les filtres de la page. Cliquer sur un cercle filtre son pays, et sa ville si elle est connue. */
	let { filters, onselect }: { filters: AnalyticsState; onselect: (place: Places['places'][number]) => void } = $props();
	const places = resource(() => getPlaces(toQuery(filters)));
</script>

<Card title="Map">
	{#if places.error}
		<p class="muted">Could not load the map: {places.error.message}</p>
	{:else if places.data}
		<div class="body" class:loading={places.loading} aria-busy={places.loading}>
			<ClickMap data={places.data} {onselect} />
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
</style>
