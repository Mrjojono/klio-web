<script lang="ts">
	import { listLinks } from '#lib/features/links/api.ts';
	import LinksTable from '#lib/features/links/components/LinksTable.svelte';
	import { LINK_STATUS } from '#lib/features/links/status.ts';
	import type { LinkStatus } from '#lib/features/links/types.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { debounced } from '#lib/utils/debounced.svelte.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	let search = $state('');
	let status = $state<LinkStatus | ''>('');
	const q = debounced(() => search.trim());
	const links = paged((cursor) => listLinks({ q: q.current || undefined, status: status || undefined, cursor }));
</script>

<PageHeader title="Your links" subtitle="Manage and monitor all your short links.">
	{#snippet actions()}<Button href="/"><Icon name="plus" size={16} /> Create link</Button>{/snippet}
</PageHeader>

<div class="filters">
	<label class="search">
		<Icon name="search" size={16} />
		<span class="sr-only">Search links</span>
		<input type="search" placeholder="Search links" bind:value={search} />
	</label>
	<select bind:value={status} aria-label="Status">
		<option value="">All statuses</option>
		{#each Object.entries(LINK_STATUS) as [value, s] (value)}<option {value}>{s.label}</option>{/each}
	</select>
</div>

{#if links.error}<Notice title="Could not load links">{links.error.message}</Notice>{/if}

<Card padded={false}>
	{#if links.items.length}
		<LinksTable links={links.items} />
	{:else if !links.loading}
		<Empty title={q.current || status ? 'No link matches these filters' : 'No links yet'}>
			<Button href="/">Create your first link</Button>
		</Empty>
	{/if}
	<LoadMore hasMore={links.hasMore} loading={links.loading} onmore={links.more} />
</Card>

<style>
	.filters { display: flex; flex-wrap: wrap; gap: 12px; }
	.search {
		flex: 1 1 320px;
		display: flex;
		align-items: center;
		gap: 10px;
		height: 44px;
		padding: 0 14px;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--muted);
	}
	.search:focus-within { border-color: var(--faint); box-shadow: var(--focus); }
	.search input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; color: var(--ink); }
	.search input:focus-visible { outline: none; }
	select { height: 44px; padding: 0 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); }
</style>
