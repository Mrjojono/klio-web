<script lang="ts">
	import { listPlaces } from '#lib/features/places/api.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { FILTER_LABEL, valueLabel, type AnalyticsState, type Dimension, type ScopeKey } from '../filters.ts';

	let { filters, linkCode, onremove, onclear }: {
		filters: AnalyticsState;
		linkCode?: string;
		onremove: (key: Dimension | ScopeKey) => void;
		onclear: () => void;
	} = $props();
	const qrPlace = resource(async () => (filters.qrPlaceId ? (await listPlaces({ ids: filters.qrPlaceId })).items[0]?.name : undefined));
	const chips = $derived([
		...(filters.linkId ? [{ key: 'linkId' as const, label: 'Link', value: linkCode ? `/${linkCode}` : 'selected' }] : []),
		...(filters.qrPlaceId ? [{ key: 'qrPlaceId' as const, label: 'QR place', value: qrPlace.data ?? 'selected' }] : []),
		...(filters.area ? [{ key: 'area' as const, label: 'Map area', value: 'selected' }] : []),
		...(Object.entries(filters.dimensions) as [Dimension, string][]).map(([key, v]) => ({
			key,
			label: FILTER_LABEL[key],
			value: valueLabel(key, v)
		}))
	]);
</script>

{#if chips.length}
	<div class="chips" role="group" aria-label="Active filters">
		{#each chips as c (c.key)}
			<button type="button" onclick={() => onremove(c.key)} aria-label="Remove filter {c.label}: {c.value}"><span class="muted">{c.label}</span> {c.value} <Icon name="close" size={12} /></button>
		{/each}
		{#if chips.length > 1}<button type="button" class="clear" onclick={onclear}>Clear all</button>{/if}
	</div>
{/if}

<style>
	.chips { display: flex; flex-wrap: wrap; gap: 8px; }
	button { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; font: inherit; font-size: 13px; color: var(--ink); background: var(--teal-tint); border: 1px solid var(--border); border-radius: 999px; cursor: pointer; }
	button:hover { border-color: var(--teal); }
	.clear { background: none; border-color: transparent; color: var(--teal); }
</style>
