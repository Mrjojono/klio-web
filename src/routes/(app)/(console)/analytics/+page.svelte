<script lang="ts">
	import { getOverview, RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import KpiRow from '#lib/features/overview/components/KpiRow.svelte';
	import TopLinks from '#lib/features/overview/components/TopLinks.svelte';
	import { NETWORK_LABEL } from '#lib/features/links/clickMeta.ts';
	import Breakdown from '#lib/ui/Breakdown.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	let days = $state('7');
	let includeBots = $state(false);
	const label = $derived(RANGES.find((r) => r.value === days)?.label.toLowerCase() ?? '');
	const overview = resource(() => getOverview({ from: sinceDays(+days), includeBots: String(includeBots), limit: 10 }));
</script>

<PageHeader title="Analytics" subtitle="Clicks across all your links." />

<div class="filters">
	<Select aria-label="Period" bind:value={days} options={RANGES} />
	<Checkbox label="Include bots" bind:checked={includeBots} />
</div>

{#if overview.error}
	<Notice title="Could not load analytics">{overview.error.message}</Notice>
{:else if overview.data}
	{@const b = overview.data.breakdowns}
	<KpiRow data={overview.data} period="vs previous period" />
	<Card title="Clicks · {label}"><ClickChart series={overview.data.timeseries} height={220} /></Card>
	<div class="grid">
		<Card title="Countries"><Breakdown rows={b.country} /></Card>
		<Card title="Referrers"><Breakdown rows={b.refererHost} /></Card>
		<Card title="Devices"><Breakdown rows={b.device} /></Card>
		<Card title="Browsers"><Breakdown rows={b.browser} /></Card>
		<Card title="Operating systems"><Breakdown rows={b.os} /></Card>
		<Card title="Languages"><Breakdown rows={b.language} /></Card>
		<Card title="Networks (ISP / organization)"><Breakdown rows={b.asOrg} empty="Needs the ASN database (bun run geo:download)." /></Card>
		<Card title="Network types">
			<Breakdown rows={b.network.map((r) => ({ ...r, value: NETWORK_LABEL[r.value] ?? r.value }))} empty="No network data yet." />
			{#if !includeBots}<p class="note muted">Data center clicks are counted as scanners: tick “Include bots” to see them.</p>{/if}
		</Card>
	</div>
	<Card title="Top links" padded={false}><TopLinks links={overview.data.topLinks} /></Card>
{/if}

<style>
	.filters { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
	.note { margin: 12px 0 0; font-size: 12px; }
	.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
</style>
