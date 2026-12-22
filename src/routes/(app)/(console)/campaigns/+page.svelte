<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { listCampaigns } from '#lib/features/campaigns/api.ts';
	import CampaignsTable from '#lib/features/campaigns/components/CampaignsTable.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const campaigns = paged((cursor) => listCampaigns(cursor));
</script>

<PageHeader title="Awareness campaigns" subtitle="Authorized phishing exercises: staff who click land on a training page, and reporting is what counts.">
	{#snippet actions()}{#if session.canEdit}<Button href="/campaigns/new"><Icon name="plus" size={15} /> New campaign</Button>{/if}{/snippet}
</PageHeader>

{#if campaigns.error}<Notice>{campaigns.error.message}</Notice>{/if}
{#if !campaigns.error || campaigns.items.length}
	<Card padded={false}>
		{#if campaigns.items.length}
			<CampaignsTable campaigns={campaigns.items} />
		{:else if !campaigns.loading}
			<Empty title="No campaign yet">{#if session.canEdit}<Button href="/campaigns/new">Create the first one</Button>{/if}</Empty>
		{/if}
		<LoadMore hasMore={campaigns.hasMore} loading={campaigns.loading} onmore={campaigns.more} />
	</Card>
{/if}
