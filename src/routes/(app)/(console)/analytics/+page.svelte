<script lang="ts">
	import { getOverview, RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import KpiRow from '#lib/features/overview/components/KpiRow.svelte';
	import ScopeFilter from '#lib/features/overview/components/ScopeFilter.svelte';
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
	let folderId = $state('');
	let campaignId = $state('');
	const label = $derived(RANGES.find((r) => r.value === days)?.label.toLowerCase() ?? '');
	const overview = resource(() =>
		getOverview({
			from: sinceDays(+days),
			includeBots: String(includeBots),
			limit: 10,
			folderId: folderId || undefined,
			campaignId: campaignId || undefined
		})
	);

	/** Filtres repris par les pages « See all ». */
	const filters = $derived(
		new URLSearchParams(
			Object.entries({ days, includeBots: String(includeBots), folderId, campaignId }).filter(([, v]) => v && v !== 'false')
		).toString()
	);
	const all = (dimension: string) => `/analytics/breakdown/${dimension}?${filters}`;

	const CARDS = [
		{ key: 'country', title: 'Countries' },
		{ key: 'refererHost', title: 'Referrers' },
		{ key: 'device', title: 'Devices' },
		{ key: 'browser', title: 'Browsers' },
		{ key: 'os', title: 'Operating systems' },
		{ key: 'language', title: 'Languages' }
	] as const;
</script>

<PageHeader title="Analytics" subtitle="Clicks across all your links." />

<div class="filters">
	<Select aria-label="Period" bind:value={days} options={RANGES} />
	<ScopeFilter bind:folderId bind:campaignId />
	<Checkbox label="Include bots" bind:checked={includeBots} />
</div>

{#if overview.error}
	<Notice title="Could not load analytics">{overview.error.message}</Notice>
{:else if overview.data}
	{@const b = overview.data.breakdowns}
	<KpiRow data={overview.data} period="vs previous period" />
	{#if overview.data.summary.uniqueVisitorsEstimated}
		<p class="note muted">
			Long period: figures come from daily totals, updated every few minutes. Unique visitors are estimated, usually within about 2%.
		</p>
	{/if}
	<Card title="Clicks · {label}"><ClickChart series={overview.data.timeseries} height={220} /></Card>
	<div class="grid">
		{#each CARDS as card (card.key)}
			<Card title={card.title}>
				{#snippet actions()}<a class="all" href={all(card.key)}>See all</a>{/snippet}
				<Breakdown rows={b[card.key]} />
			</Card>
		{/each}
		<Card title="Networks (ISP / organization)">
			{#snippet actions()}<a class="all" href={all('asOrg')}>See all</a>{/snippet}
			<Breakdown rows={b.asOrg} empty="Needs the ASN database (bun run geo:download)." />
		</Card>
		<Card title="Network types">
			<Breakdown rows={b.network.map((r) => ({ ...r, value: NETWORK_LABEL[r.value] ?? r.value }))} empty="No network data yet." />
			{#if !includeBots}<p class="note muted">Data center clicks are counted as scanners: tick “Include bots” to see them.</p>{/if}
		</Card>
	</div>
	<Card title="Top links" padded={false}>
		{#snippet actions()}<a class="all" href="/analytics/links?{filters}">See all</a>{/snippet}
		<TopLinks links={overview.data.topLinks} />
	</Card>
{/if}

<style>
	.filters { display: flex; align-items: center; gap: 12px 20px; flex-wrap: wrap; }
	.note { margin: 0; font-size: 12px; }
	.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
	.all { font-size: 13px; color: var(--teal); }
</style>
