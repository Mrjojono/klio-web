<script lang="ts">
	import { getFeeds, syncFeeds } from '#lib/features/security/api.ts';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import FeedsTable from '#lib/features/security/components/FeedsTable.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const feeds = resource(() => getFeeds());
	let queued = $state(false);
	const sync = action(async () => {
		await syncFeeds();
		queued = true;
		setTimeout(feeds.reload, 3000);
	});
</script>

<PageHeader title="Threat feeds" subtitle="Lists of known phishing and malware URLs, checked on every click and every new link.">
	{#snippet actions()}
		<!-- Action de plateforme : réservée au super-admin (ADR-005). -->
		{#if session.superAdmin}<Button variant="secondary" loading={sync.pending} onclick={() => sync.run()}><Icon name="refresh" size={15} /> Sync now</Button>{/if}
	{/snippet}
</PageHeader>

{#if queued}<Notice tone="teal">Sync queued. The workers process downloads the feeds; counts update in a few seconds.</Notice>{/if}
{#if sync.error}<Notice>{sync.error.message}</Notice>{/if}
{#if feeds.error}
	<Notice>{feeds.error.message}</Notice>
{:else if feeds.data}
	<Card padded={false}><FeedsTable feeds={feeds.data.feeds} /></Card>
{/if}
