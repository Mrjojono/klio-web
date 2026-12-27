<script lang="ts">
	import { NETWORK_LABEL } from '#lib/features/links/clickMeta.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { FILTER_LABEL, type AnalyticsState, type Dimension } from '../filters.ts';

	let { filters, linkCode, onremove, onclear }: {
		filters: AnalyticsState;
		linkCode?: string;
		onremove: (key: Dimension | 'linkId' | 'area') => void;
		onclear: () => void;
	} = $props();
	const chips = $derived([
		...(filters.linkId ? [{ key: 'linkId' as const, label: 'Link', value: linkCode ? `/${linkCode}` : 'selected' }] : []),
		...(filters.area ? [{ key: 'area' as const, label: 'Map area', value: 'selected' }] : []),
		...(Object.entries(filters.dimensions) as [Dimension, string][]).map(([key, v]) => ({
			key,
			label: FILTER_LABEL[key],
			value: v === 'unknown' ? 'Unknown' : key === 'network' ? (NETWORK_LABEL[v] ?? v) : v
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
