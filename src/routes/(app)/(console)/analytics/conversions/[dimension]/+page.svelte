<script lang="ts">
	import { page } from '$app/state';
	import { getConversionsBy, offsetPage } from '#lib/features/overview/api.ts';
	import ConversionsBy from '#lib/features/overview/components/ConversionsBy.svelte';
	import { DIMENSION_LABEL, filterHref, parseState, periodLabel, toQuery, toSearch, type Dimension } from '#lib/features/overview/filters.ts';
	import Card from '#lib/ui/Card.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const dimension = $derived(page.params.dimension as Dimension);
	const filters = $derived(parseState(page.url.searchParams));
	const rows = paged(offsetPage((offset, limit) => getConversionsBy({ ...toQuery(filters), dimension, offset, limit })));
</script>

<nav class="crumbs muted"><a href="/analytics?{toSearch(filters)}">Analytics</a> / Conversions</nav>
<PageHeader
	title="Conversions · {DIMENSION_LABEL[dimension] ?? dimension}"
	subtitle="{periodLabel(filters)}, ranked by sales. Conversions count on their own date, clicks on theirs."
/>

{#if rows.error}<Notice>{rows.error.message}</Notice>{/if}
<Card padded={false}>
	{#if rows.items.length}
		<ConversionsBy rows={rows.items} {dimension} href={(v) => filterHref(filters, dimension, v)} />
	{:else if !rows.loading}
		<p class="muted">No conversions in this period.</p>
	{/if}
	<LoadMore hasMore={rows.hasMore} loading={rows.loading} onmore={rows.more} />
</Card>

<style>
	.crumbs { font-size: 13px; }
	p { margin: 0; padding: 20px; font-size: 14px; }
</style>
