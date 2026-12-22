<script lang="ts">
	import { page } from '$app/state';
	import { getBreakdown, offsetPage } from '#lib/features/overview/api.ts';
	import { DIMENSION_LABEL, parseState, periodLabel, toQuery, toSearch, type Dimension } from '#lib/features/overview/filters.ts';
	import Card from '#lib/ui/Card.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const dimension = $derived(page.params.dimension as Dimension);
	const filters = $derived(parseState(page.url.searchParams));
	const back = $derived(`/analytics?${toSearch(filters)}`);
	const only = (value: string) => `/analytics?${toSearch({ ...filters, dimensions: { ...filters.dimensions, [dimension]: value } })}`;
	const rows = paged(
		offsetPage((offset, limit) => getBreakdown({ ...toQuery(filters), dimension, offset, limit }))
	);
</script>

<nav class="crumbs muted"><a href={back}>Analytics</a> / {DIMENSION_LABEL[dimension] ?? dimension}</nav>
<PageHeader title={DIMENSION_LABEL[dimension] ?? dimension} subtitle="{periodLabel(filters)}, every value ranked by clicks." />

{#if rows.error}<Notice>{rows.error.message}</Notice>{/if}
<Card padded={false}>
	<table class="table">
		<thead><tr><th class="rank">#</th><th>Value</th><th class="num">Clicks</th></tr></thead>
		<tbody>
			{#each rows.items as row, i (row.value)}
				<tr><td class="rank muted">{i + 1}</td><td><a href={only(row.value)}>{row.value === 'unknown' ? 'Unknown' : row.value}</a></td><td class="num">{formatInt(row.clicks)}</td></tr>
			{:else}
				{#if !rows.loading}<tr><td colspan="3" class="muted">No clicks in this period.</td></tr>{/if}
			{/each}
		</tbody>
	</table>
	<LoadMore hasMore={rows.hasMore} loading={rows.loading} onmore={rows.more} />
</Card>

<style>
	.crumbs { font-size: 13px; }
	.rank { width: 48px; }
</style>
