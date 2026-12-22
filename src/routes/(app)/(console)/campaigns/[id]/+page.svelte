<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { deleteCampaign, endCampaign, getCampaign, launchCampaign } from '#lib/features/campaigns/api.ts';
	import CampaignStats from '#lib/features/campaigns/components/CampaignStats.svelte';
	import TargetsForm from '#lib/features/campaigns/components/TargetsForm.svelte';
	import TargetsTable from '#lib/features/campaigns/components/TargetsTable.svelte';
	import { CAMPAIGN_STATUS } from '#lib/features/campaigns/status.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatDate } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const id = $derived(page.params.id!);
	const campaign = resource(() => getCampaign(id));
	let message = $state('');

	const launch = action(async () => {
		if (!confirm('Send the exercise e-mail to every recipient now?')) return;
		const { queued } = await launchCampaign(id);
		message = `${queued} e-mail(s) queued.`;
		campaign.reload();
	});
	const end = action(async () => {
		await endCampaign(id);
		campaign.reload();
	});
	const remove = action(async () => {
		if (!confirm('Delete this campaign and all its results?')) return;
		await deleteCampaign(id);
		await goto('/campaigns');
	});
	const error = $derived(launch.error ?? end.error ?? remove.error);
</script>

<nav class="crumbs muted"><a href="/campaigns">Campaigns</a> / {campaign.data?.name ?? '…'}</nav>

{#if campaign.error}
	<Notice title="Could not load this campaign">{campaign.error.message}</Notice>
{:else if campaign.data}
	{@const c = campaign.data}
	<header>
		<div>
			<h1>{c.name} <Badge tone={CAMPAIGN_STATUS[c.status].tone}>{CAMPAIGN_STATUS[c.status].label}</Badge></h1>
			<p class="muted">“{c.subject}” from {c.fromName} · authorized by {c.authorizedBy} · staff informed {formatDate(c.employeesInformedAt)}</p>
		</div>
		{#if session.canEdit}
		<div class="actions">
			{#if c.status === 'DRAFT'}
				<Button loading={launch.pending} disabled={!c.stats.targets} onclick={() => launch.run()}><Icon name="play" size={15} /> Launch</Button>
			{:else if c.status === 'RUNNING'}
				<Button variant="secondary" loading={end.pending} onclick={() => end.run()}><Icon name="stop" size={15} /> End</Button>
			{/if}
			<Button variant="danger" loading={remove.pending} onclick={() => remove.run()}><Icon name="trash" size={15} /> Delete</Button>
		</div>
		{/if}
	</header>

	{#if message}<Notice tone="teal">{message}</Notice>{/if}
	{#if error}<Notice>{error.message}</Notice>{/if}

	<CampaignStats stats={c.stats} />

	{#if c.status === 'DRAFT' && session.canEdit}
		<Card title="Add recipients"><TargetsForm campaignId={id} onadded={() => campaign.reload()} /></Card>
	{/if}

	{#if c.anonymized}
		<Notice tone="stone">Results are aggregated: individual results are not available for this campaign.</Notice>
	{:else}
		{#key c.stats.targets}
			<Card title="Recipients" padded={false}><TargetsTable campaignId={id} /></Card>
		{/key}
	{/if}
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
	h1 { display: flex; align-items: center; gap: 12px; margin: 0; font-family: var(--font-serif); font-weight: 400; font-size: 36px; }
	header p { margin: 6px 0 0; }
	.actions { display: flex; gap: 8px; }
</style>
