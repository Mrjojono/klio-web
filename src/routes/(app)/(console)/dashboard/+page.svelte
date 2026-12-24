<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import SpikesNotice from '#lib/features/alerts/components/SpikesNotice.svelte';
	import { getOverview } from '#lib/features/overview/api.ts';
	import KpiRow from '#lib/features/overview/components/KpiRow.svelte';
	import TopLinks from '#lib/features/overview/components/TopLinks.svelte';
	import LiveClicks from '#lib/features/live/components/LiveClicks.svelte';
	import ProtectionSummary from '#lib/features/security/components/ProtectionSummary.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const overview = resource(() => getOverview({ interval: 'day', limit: 5 }));
	const hour = new Date().getHours();
	const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
</script>

<PageHeader title={greeting} subtitle="Here is what happened with your links over the last 7 days.">
	{#snippet actions()}{#if session.canEdit}<Button href="/"><Icon name="plus" size={15} /> Create link</Button>{/if}{/snippet}
</PageHeader>

<SpikesNotice />
{#if overview.error}
	<Notice title="Could not load the dashboard">{overview.error.message}</Notice>
{:else if overview.data}
	<KpiRow data={overview.data} period="vs previous 7 days" />
	<div class="grid">
		<Card title="Activity">
			{#snippet actions()}<a class="more" href="/analytics">Analytics</a>{/snippet}
			<ClickChart series={overview.data.timeseries} range={overview.data.range} />
		</Card>
		<Card title="Protection">
			{#snippet actions()}<a class="more" href="/security/events">Decisions</a>{/snippet}
			<ProtectionSummary />
		</Card>
	</div>
	<Card title="Live clicks"><LiveClicks /></Card>
	<Card title="Top links" padded={false}>
		{#snippet actions()}<a class="more" href="/links">All links</a>{/snippet}
		<TopLinks links={overview.data.topLinks} />
	</Card>
{/if}

<style>
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
	.more { font-size: 13px; color: var(--muted); }
	@media (max-width: 1000px) { .grid { grid-template-columns: 1fr; } }
</style>
