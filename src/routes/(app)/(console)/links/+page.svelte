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
	import Select from '#lib/ui/Select.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { debounced } from '#lib/utils/debounced.svelte.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	let search = $state('');
	let status = $state<LinkStatus | ''>('');
	const STATUSES = [{ value: '', label: 'All statuses' }, ...Object.entries(LINK_STATUS).map(([value, s]) => ({ value, label: s.label }))];
	const q = debounced(() => search.trim());
	const links = paged((cursor) => listLinks({ q: q.current || undefined, status: status || undefined, cursor }));
</script>

<PageHeader title="Your links" subtitle="Manage and monitor all your short links.">
	{#snippet actions()}
		<Button variant="secondary" href="/links/bulk">Bulk create</Button>
		<Button href="/"><Icon name="plus" size={16} /> Create link</Button>
	{/snippet}
</PageHeader>

<div class="filters">
	<TextField label="Search links" hideLabel type="search" placeholder="Search links" bind:value={search}>
		{#snippet start()}<Icon name="search" size={16} />{/snippet}
	</TextField>
	<Select aria-label="Status" bind:value={status} options={STATUSES} />
</div>

{#if links.error}<Notice title="Could not load links">{links.error.message}</Notice>{/if}

{#if !links.error || links.items.length}
<Card padded={false}>
	{#if links.items.length}
		<LinksTable links={links.items} />
	{:else if !links.loading && !links.error}
		<Empty title={q.current || status ? 'No link matches these filters' : 'No links yet'}>
			<Button href="/">Create your first link</Button>
		</Empty>
	{/if}
	<LoadMore hasMore={links.hasMore} loading={links.loading} onmore={links.more} />
</Card>
{/if}

<style>
	.filters { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; }
	.filters > :global(*) { min-width: 0; }
	.filters > :global(:first-child) { flex: 1 1 240px; }
</style>
