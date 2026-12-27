<script lang="ts">
	import { goto } from '$app/navigation';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { createLinksBulk } from '#lib/features/links/api.ts';
	import { deletePlace, listPlaces, type QrPlace } from '#lib/features/places/api.ts';
	import AccuracyCard from '#lib/features/places/components/AccuracyCard.svelte';
	import PlaceForm from '#lib/features/places/components/PlaceForm.svelte';
	import { showPosition } from '#lib/features/places/position.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { debounced } from '#lib/utils/debounced.svelte.ts';
	import { formatInt, plural } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	/** Liens par création (limite de l'API). */
	const MAX = 100;
	let search = $state('');
	const q = debounced(() => search.trim());
	const places = paged((cursor) => listPlaces({ q: q.current || undefined, cursor }));
	let picked = $state<string[]>([]);
	let editing = $state('');
	let target = $state('');
	const url = $derived(/^https?:\/\//i.test(target.trim()) || !target.trim() ? target.trim() : `https://${target.trim()}`);

	const create = action(async () => {
		const { results } = await createLinksBulk({ links: picked.map((qrPlaceId) => ({ targetUrl: url, qrPlaceId })) });
		const codes = results.flatMap((r) => (r.ok && r.link ? [r.link.code] : []));
		if (!codes.length) throw new Error(results[0]?.error?.message ?? 'No link was created');
		const failed = results.length - codes.length;
		await goto(`/places/sheet?codes=${codes.join(',')}${failed ? `&failed=${failed}` : ''}`);
	});
	const remove = action(async (p: QrPlace) => {
		if (!confirm(`Delete “${p.name}”? Its ${plural(p.linkCount, 'link')} keep working, but no longer count for this place.`)) return;
		await deletePlace(p.id);
		picked = picked.filter((id) => id !== p.id);
		places.reload();
	});
	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (picked.length && url) create.run();
	}
</script>

<PageHeader title="QR places" subtitle="Give each poster, shop or stand its own QR code: you then know which place a scan comes from, without asking visitors anything." />

{#if session.canEdit}
	<Card title="Add a place"><PlaceForm onsaved={places.reload} /></Card>
{/if}

{#if places.error}<Notice title="Could not load places">{places.error.message}</Notice>{/if}
{#if remove.error}<Notice>{remove.error.message}</Notice>{/if}

<Card padded={false}>
	{#if places.items.length || search}
		<div class="bar">
			<TextField label="Find a place" hideLabel type="search" placeholder="Find a place" bind:value={search} />
			{#if session.canEdit}
				<form onsubmit={submit}>
					<TextField label="Destination of the QR codes" hideLabel inputmode="url" placeholder="Destination: https://example.com/offer" bind:value={target} />
					<Button type="submit" loading={create.pending} disabled={!picked.length || !url}>{picked.length ? `Create ${plural(picked.length, 'QR code')}` : 'Select places below'}</Button>
				</form>
			{/if}
		</div>
	{/if}
	{#if create.error}<div class="pad"><Notice title="QR codes not created">{create.error.message}</Notice></div>{/if}
	{#if places.items.length}
		<div class="scroll">
			<table class="table">
				<thead><tr>{#if session.canEdit}<th><span class="sr">Select</span></th>{/if}<th>Place</th><th>Position</th><th class="num">Links</th><th class="num">Clicks</th><th><span class="sr">Actions</span></th></tr></thead>
				<tbody>
					{#each places.items as p (p.id)}
						{#if editing === p.id}
							<tr><td colspan="6"><PlaceForm place={p} oncancel={() => (editing = '')} onsaved={() => ((editing = ''), places.reload())} /></td></tr>
						{:else}
							<tr>
								{#if session.canEdit}<td class="check"><input type="checkbox" aria-label="Select {p.name}" value={p.id} bind:group={picked} disabled={picked.length >= MAX && !picked.includes(p.id)} /></td>{/if}
								<td>{p.name}</td>
								<td class="muted mono">{showPosition(p)}</td>
								<td class="num"><a href="/links?qrPlaceId={p.id}">{formatInt(p.linkCount)}</a></td>
								<td class="num"><a href="/analytics?qrPlaceId={p.id}">{formatInt(p.clicks)}</a></td>
								<td class="actions">
									{#if session.canEdit}
										<Button variant="ghost" size="sm" onclick={() => (editing = p.id)}>Edit</Button>
										<Button variant="ghost" size="sm" onclick={() => remove.run(p)}>Delete</Button>
									{/if}
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
	{:else if !places.loading && !places.error}
		<Empty title={search ? 'No place with this name' : 'No places yet'}>{search ? 'Try another word.' : session.canEdit ? 'Add the first one above, then create its QR code.' : 'Members of this workspace can add them.'}</Empty>
	{/if}
	<LoadMore hasMore={places.hasMore} loading={places.loading} onmore={places.more} />
</Card>

<AccuracyCard />

<style>
	.bar { display: flex; flex-wrap: wrap; gap: 12px 24px; padding: 16px; border-bottom: 1px solid var(--border-soft); }
	.bar > :global(:first-child) { flex: 0 1 220px; }
	.bar form { flex: 1 1 420px; display: flex; align-items: center; gap: 12px; }
	.scroll { overflow-x: auto; position: relative; }
	.pad { padding: 16px 16px 0; }
	.check { width: 24px; }
	.check input { width: 18px; height: 18px; accent-color: var(--teal); vertical-align: middle; }
	.actions { text-align: right; white-space: nowrap; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
	td a { color: var(--ink); }
	@media (max-width: 640px) { .bar form { flex-direction: column; align-items: stretch; } }
</style>
