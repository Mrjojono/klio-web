<script lang="ts">
	import EditorsOnly from '#lib/features/workspace/components/EditorsOnly.svelte';
	import { goto } from '$app/navigation';
	import CampaignForm from '#lib/features/campaigns/components/CampaignForm.svelte';
	import Card from '#lib/ui/Card.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
</script>

<nav class="crumbs muted"><a href="/campaigns">Campaigns</a> / New</nav>
<PageHeader title="New campaign" subtitle="Created as a draft. Add recipients, then launch." />
<EditorsOnly><Card><CampaignForm oncreated={(c) => goto(`/campaigns/${c.id}`)} /></Card></EditorsOnly>

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
</style>
