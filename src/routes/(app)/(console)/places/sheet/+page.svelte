<script lang="ts">
	import { page } from '$app/state';
	import { listLinks, qrUrl } from '#lib/features/links/api.ts';
	import { listPlaces } from '#lib/features/places/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { plural, shortUrl } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	/** Planche de QR codes à imprimer puis découper, un par lieu. */
	const codes = $derived(page.url.searchParams.get('codes') ?? '');
	const failed = $derived(Number(page.url.searchParams.get('failed')) || 0);
	let names = $state(true);
	const sheet = resource(async () => {
		if (!codes) return [];
		const { items } = await listLinks({ codes, limit: 100 } as never);
		const ids = [...new Set(items.flatMap((l) => l.qrPlaceId ?? []))];
		const found = ids.length ? (await listPlaces({ ids: ids.join(','), limit: 100 })).items : [];
		const nameOf = new Map(found.map((p) => [p.id, p.name]));
		return items.map((link) => ({ link, name: nameOf.get(link.qrPlaceId ?? '') ?? '' })).sort((a, b) => a.name.localeCompare(b.name));
	});
</script>

<nav class="crumbs muted no-print"><a href="/places">QR places</a> / Print</nav>
<div class="no-print">
	<PageHeader title="Print QR codes" subtitle="Put each code in the place written under it: the figures depend on it.">
		{#snippet actions()}
			<Checkbox label="Show place names" bind:checked={names} />
			<Button disabled={!sheet.data?.length} onclick={() => window.print()}>Print or save as PDF</Button>
		{/snippet}
	</PageHeader>
</div>
{#if failed}<div class="no-print"><Notice title="Some QR codes are missing">{plural(failed, 'link')} could not be created. Try again for the places that are not listed here.</Notice></div>{/if}

{#if sheet.error}
	<Notice title="Could not load the QR codes">{sheet.error.message}</Notice>
{:else if sheet.data?.length}
	<ul>
		{#each sheet.data as { link, name } (link.id)}
			<li>
				<img src={qrUrl(link, 512)} alt="QR code for {link.shortUrl}" />
				{#if names && name}<strong>{name}</strong>{/if}
				<span class="mono">{shortUrl(link.shortUrl)}</span>
			</li>
		{/each}
	</ul>
{:else if sheet.data}
	<Empty title="No QR codes to print">Select places in <a href="/places">QR places</a> to create some.</Empty>
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
	li { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 16px; text-align: center; background: #fff; color: #111; border: 1px dashed var(--border); border-radius: var(--radius); overflow-wrap: anywhere; }
	img { width: 100%; max-width: 220px; aspect-ratio: 1; }
	.mono { font-size: 13px; }
	@media print {
		.no-print { display: none; }
		ul { grid-template-columns: repeat(3, 1fr); gap: 8mm; }
		li { break-inside: avoid; }
	}
</style>
