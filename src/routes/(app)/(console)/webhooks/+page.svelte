<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { getReliability, listWorkspaceDeliveries, retryFailed } from '#lib/features/webhooks/api.ts';
	import DeliveriesTable from '#lib/features/webhooks/components/DeliveriesTable.svelte';
	import FailingWebhooks from '#lib/features/webhooks/components/FailingWebhooks.svelte';
	import WebhookAlertSettings from '#lib/features/webhooks/components/WebhookAlertSettings.svelte';
	import WorkspaceWebhooks from '#lib/features/webhooks/components/WorkspaceWebhooks.svelte';
	import type { Delivery, DeliveryStatus } from '#lib/features/webhooks/types.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import StatTile from '#lib/ui/StatTile.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatInt, formatPercent, formatRelative } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	let status = $state<string>('FAILED');
	const statuses = [
		{ value: 'FAILED', label: 'Failed' },
		{ value: 'PENDING', label: 'Pending' },
		{ value: 'DELIVERED', label: 'Delivered' },
		{ value: 'ALL', label: 'All' }
	];
	const reliability = resource(() => getReliability(7));
	const deliveries = paged((cursor) =>
		listWorkspaceDeliveries(status === 'ALL' ? undefined : (status as DeliveryStatus), cursor)
	);

	let queued = $state<number | null>(null);
	async function refresh() {
		await Promise.all([reliability.reload(), deliveries.reload()]);
	}
	const retryAll = action(async () => {
		if (!confirm('Send every failed delivery again (100 at most)?')) return;
		queued = (await retryFailed()).queued;
		await refresh();
	});
	const retryOne = action(async (d: Delivery) => {
		queued = (await retryFailed([d.id])).queued;
		await refresh();
	});
	const isAdmin = $derived(session.role === 'ADMIN' || session.role === 'OWNER');
	const error = $derived(reliability.error ?? deliveries.error ?? retryAll.error ?? retryOne.error);
</script>

<PageHeader title="Webhooks" subtitle="Deliveries to your endpoints, across every link of this workspace." />

<FailingWebhooks />

{#if reliability.data}
	{@const r = reliability.data}
	<div class="tiles">
		<StatTile label="Success rate · 7 days" value={r.successRate == null ? '—' : formatPercent(r.successRate)} hint="{formatInt(r.delivered)} delivered" />
		<StatTile label="Failed · 7 days" value={formatInt(r.failed)} hint={r.lastFailureAt ? `last ${formatRelative(r.lastFailureAt)}` : 'none'} />
		<StatTile label="Pending" value={formatInt(r.pending)} />
		<StatTile label="Attempts per delivery" value={r.avgAttempts == null ? '—' : r.avgAttempts.toFixed(1)} hint="successful deliveries" />
	</div>
	{#if r.failingLinks.length}
		<Card title="Links with failures">
			<ul class="failing">
				{#each r.failingLinks as l (l.linkId)}
					<li><a class="mono" href="/links/{l.code}">/{l.code}</a><span class="muted">{formatInt(l.failed)} failed</span></li>
				{/each}
			</ul>
		</Card>
	{/if}
{/if}

{#if error}<Notice>{error.message}</Notice>{/if}
{#if queued != null}<Notice tone="teal">{queued} {queued === 1 ? 'delivery' : 'deliveries'} queued again.</Notice>{/if}

<Card title="Deliveries" padded={false}>
	{#snippet actions()}
		<div class="bar">
			<Select aria-label="Status" options={statuses} bind:value={status} onchange={() => deliveries.reload()} />
			{#if session.canEdit && status === 'FAILED' && deliveries.items.length}
				<Button variant="secondary" loading={retryAll.pending} onclick={() => retryAll.run()}>Retry all failed</Button>
			{/if}
		</div>
	{/snippet}
	{#if deliveries.items.length}
		<DeliveriesTable deliveries={deliveries.items} onretry={session.canEdit ? (d) => retryOne.run(d) : undefined} />
	{:else if !deliveries.loading && !deliveries.error}
		<Empty title={status === 'FAILED' ? 'No failed delivery' : 'No delivery'}>
			Failed deliveries land here after every retry is used, so you can send them again.
		</Empty>
	{/if}
	<LoadMore hasMore={deliveries.hasMore} loading={deliveries.loading} onmore={deliveries.more} />
</Card>

{#if isAdmin}
	<!-- Le worker livre l'essai en quelques instants. -->
	<WorkspaceWebhooks onsent={() => setTimeout(refresh, 1500)} />
{/if}

<WebhookAlertSettings />

<style>
	.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
	.bar { display: flex; align-items: center; gap: 8px; padding: 8px 0; }
	.failing { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
	.failing li { display: flex; justify-content: space-between; }
	.failing a { color: var(--teal-ink); }
</style>
