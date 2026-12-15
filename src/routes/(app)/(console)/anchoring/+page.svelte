<script lang="ts">
	import { getRegistry, listAnchors, runAnchoring, watchRegistry } from '#lib/features/anchoring/api.ts';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import AnchorsTable from '#lib/features/anchoring/components/AnchorsTable.svelte';
	import RegistryCard from '#lib/features/anchoring/components/RegistryCard.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const anchors = paged((cursor) => listAnchors(cursor));
	const registry = resource(() => getRegistry());
	let message = $state('');

	const run = action(async () => {
		await runAnchoring();
		message = 'Anchoring batch queued. The workers process hashes clicks and audit entries older than one minute into a Merkle tree.';
		setTimeout(anchors.reload, 3000);
	});
	const watch = action(async () => {
		await watchRegistry();
		message = 'Contract check queued. Any unknown root or role change raises an alert.';
		setTimeout(registry.reload, 3000);
	});
	const error = $derived(run.error ?? watch.error);
</script>

<PageHeader title="Anchoring" subtitle="Clicks and security decisions are hashed into Merkle trees. Only the root is published, never URLs or personal data.">
	{#snippet actions()}
		{#if session.superAdmin}<Button loading={run.pending} onclick={() => run.run()}><Icon name="cube" size={15} /> Anchor now</Button>{/if}
	{/snippet}
</PageHeader>

{#if message}<Notice tone="teal">{message}</Notice>{/if}
{#if error}<Notice>{error.message}</Notice>{/if}

<div class="grid">
	<Card title="Batches" padded={false}>
		{#if anchors.error}
			<p class="muted pad">{anchors.error.message}</p>
		{:else if anchors.items.length}
			<AnchorsTable anchors={anchors.items} />
		{:else if !anchors.loading}
			<Empty title="No batch yet" />
		{/if}
		<LoadMore hasMore={anchors.hasMore} loading={anchors.loading} onmore={anchors.more} />
	</Card>
	<Card title="On-chain registry">
		{#snippet actions()}
			{#if registry.data && session.superAdmin}<Button size="sm" variant="ghost" loading={watch.pending} onclick={() => watch.run()}>Check now</Button>{/if}
		{/snippet}
		{#if registry.error}<Notice>{registry.error.message}</Notice>{:else if !registry.loading}<RegistryCard registry={registry.data ?? null} />{/if}
	</Card>
</div>

<style>
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; align-items: start; }
	.pad { margin: 0; padding: 20px; font-size: 14px; }
	@media (max-width: 1100px) { .grid { grid-template-columns: 1fr; } }
</style>
