<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { listLinks } from '#lib/features/links/api.ts';
	import LinksTable from '#lib/features/links/components/LinksTable.svelte';
	import { linksCsvUrl, listFolders } from '#lib/features/links/groups.ts';
	import { LINK_STATUS } from '#lib/features/links/status.ts';
	import type { LinkStatus } from '#lib/features/links/types.ts';
	import { listMarketingCampaigns } from '#lib/features/marketing/api.ts';
	import { listPlaces } from '#lib/features/places/api.ts';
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
	import { resource } from '#lib/utils/resource.svelte.ts';

	// Filtres initiaux depuis l'URL (liens partagés, « voir les liens » d'un dossier ou d'une campagne).
	const params = page.url.searchParams;
	let search = $state(params.get('q') ?? '');
	let tagInput = $state(params.get('tag') ?? '');
	let status = $state<LinkStatus | ''>((params.get('status') as LinkStatus | null) ?? '');
	let folderId = $state(params.get('folderId') ?? '');
	let campaignId = $state(params.get('campaignId') ?? '');
	let qrPlaceId = $state(params.get('qrPlaceId') ?? '');
	const qrPlace = resource(async () => (qrPlaceId ? (await listPlaces({ ids: qrPlaceId })).items[0]?.name : undefined));

	const folders = resource(listFolders);
	const campaigns = resource(() => listMarketingCampaigns({ limit: 100 }));
	const STATUSES = [{ value: '', label: 'All statuses' }, ...Object.entries(LINK_STATUS).map(([value, s]) => ({ value, label: s.label }))];
	const folderOptions = $derived([
		{ value: '', label: 'All folders' },
		{ value: 'none', label: 'Not in a folder' },
		...(folders.data ?? []).map((f) => ({ value: f.id, label: `${f.name} (${f.linkCount ?? 0})` }))
	]);
	const campaignOptions = $derived([
		{ value: '', label: 'All campaigns' },
		...(campaigns.data?.items ?? []).map((c) => ({ value: c.id, label: c.name }))
	]);
	const folderNames = $derived(new Map((folders.data ?? []).map((f) => [f.id, f.name])));

	const q = debounced(() => search.trim());
	const tag = debounced(() => tagInput.trim().toLowerCase());
	const filters = $derived({
		q: q.current || undefined,
		tag: tag.current || undefined,
		status: status || undefined,
		folderId: folderId || undefined,
		campaignId: campaignId || undefined,
		qrPlaceId: qrPlaceId || undefined
	});
	const filtered = $derived(Object.values(filters).some(Boolean));
	const links = paged((cursor) => listLinks({ ...filters, cursor }));
	const exportHref = $derived(linksCsvUrl(filters));

	// Les filtres restent dans l'adresse : recharger ou partager la page les conserve.
	$effect(() => {
		const query = new URLSearchParams(Object.entries(filters).filter((e): e is [string, string] => Boolean(e[1]))).toString();
		const url = query ? `?${query}` : location.pathname;
		if (location.search !== (query ? `?${query}` : '')) replaceState(url, {});
	});

	function clear() {
		search = tagInput = status = folderId = campaignId = qrPlaceId = '';
	}
</script>

<PageHeader title="Your links" subtitle="Manage and monitor all your short links.">
	{#snippet actions()}
		<a class="export" href={exportHref} download><Icon name="download" size={16} /> Export CSV</a>
		<Button variant="secondary" href="/links/folders">Folders</Button>
		{#if session.canEdit}
			<Button variant="secondary" href="/links/bulk">Bulk create / import</Button>
			<Button href="/"><Icon name="plus" size={16} /> Create link</Button>
		{/if}
	{/snippet}
</PageHeader>

<div class="filters">
	<TextField label="Search links" hideLabel type="search" placeholder="Search links" bind:value={search}>
		{#snippet start()}<Icon name="search" size={16} />{/snippet}
	</TextField>
	<div class="tag"><TextField label="Tag" hideLabel type="search" placeholder="Tag" bind:value={tagInput} /></div>
	<Select aria-label="Status" bind:value={status} options={STATUSES} />
	{#if (folders.data?.length ?? 0) > 0}<Select aria-label="Folder" bind:value={folderId} options={folderOptions} />{/if}
	{#if (campaigns.data?.items.length ?? 0) > 0}<Select aria-label="Campaign" bind:value={campaignId} options={campaignOptions} />{/if}
	{#if qrPlaceId}<span class="muted">QR place: {qrPlace.data ?? '…'}</span>{/if}
	{#if filtered}<Button variant="ghost" size="sm" onclick={clear}>Clear filters</Button>{/if}
</div>

{#if links.error}
	<Notice title="Could not load links">
		{links.error.message}
		<span><Button variant="secondary" size="sm" onclick={links.reload}>Try again</Button></span>
	</Notice>
{/if}

{#if !links.error || links.items.length}
<Card padded={false}>
	{#if links.items.length}
		<LinksTable links={links.items} folders={folderNames} ontag={(t) => (tagInput = t)} />
	{:else if !links.loading && !links.error}
		<Empty title={filtered ? 'No link matches these filters' : 'No links yet'}>
			{#if filtered}<Button variant="secondary" onclick={clear}>Clear filters</Button>{:else if session.canEdit}<Button href="/">Create your first link</Button>{/if}
		</Empty>
	{/if}
	<LoadMore hasMore={links.hasMore} loading={links.loading} onmore={links.more} />
</Card>
{/if}

<style>
	.filters { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; }
	.filters > :global(*) { min-width: 0; }
	.filters > :global(:first-child) { flex: 1 1 240px; }
	.tag { width: 140px; }
	.export { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--ink-soft); padding: 0 8px; }
	.export:hover { color: var(--teal); }
</style>
