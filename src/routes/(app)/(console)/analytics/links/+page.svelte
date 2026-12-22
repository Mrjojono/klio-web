<script lang="ts">
	import { page } from '$app/state';
	import { getTopLinks, offsetPage, RANGES } from '#lib/features/overview/api.ts';
	import { filtersFrom } from '#lib/features/overview/filters.ts';
	import Card from '#lib/ui/Card.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { formatInt, shortUrl } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const filters = $derived(filtersFrom(page.url.searchParams));
	const period = $derived(RANGES.find((r) => r.value === String(filters.days))?.label ?? `Last ${filters.days} days`);
	const links = paged(offsetPage((offset, limit) => getTopLinks({ ...filters.query, offset, limit })));
</script>

<nav class="crumbs muted"><a href="/analytics">Analytics</a> / Links</nav>
<PageHeader title="Links by clicks" subtitle="{period}, every link with at least one click." />

{#if links.error}<Notice>{links.error.message}</Notice>{/if}
<Card padded={false}>
	<table class="table">
		<thead><tr><th class="rank">#</th><th>Link</th><th>Destination</th><th class="num">Clicks</th><th class="num">Visitors</th></tr></thead>
		<tbody>
			{#each links.items as l, i (l.linkId)}
				<tr>
					<td class="rank muted">{i + 1}</td>
					<td><a class="mono" href="/links/{l.code}">/{l.code}</a></td>
					<td class="muted ellipsis">{shortUrl(l.targetUrl, 56)}</td>
					<td class="num">{formatInt(l.clicks)}</td>
					<td class="num">{formatInt(l.uniqueVisitors)}</td>
				</tr>
			{:else}
				{#if !links.loading}<tr><td colspan="5" class="muted">No clicks in this period.</td></tr>{/if}
			{/each}
		</tbody>
	</table>
	<LoadMore hasMore={links.hasMore} loading={links.loading} onmore={links.more} />
</Card>

<style>
	.crumbs { font-size: 13px; }
	.rank { width: 48px; }
	a { color: var(--ink); }
</style>
