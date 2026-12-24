<script lang="ts">
	import { page } from '$app/state';
	import { compareCampaigns } from '#lib/features/marketing/api.ts';
	import { RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import Card from '#lib/ui/Card.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { formatDate, formatInt, formatPercent } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const ids = $derived((page.url.searchParams.get('ids') ?? '').split(',').filter(Boolean));
	const CAMPAIGNS = 'campaigns';
	let period = $state(CAMPAIGNS);
	const periods = [{ value: CAMPAIGNS, label: 'Campaign dates' }, ...RANGES];
	const cmp = resource(() => compareCampaigns(ids, period === CAMPAIGNS ? {} : { from: sinceDays(+period) }));

	// Meilleure valeur de chaque ligne mise en avant.
	type Item = NonNullable<typeof cmp.data>['items'][number];
	const ROWS: { label: string; value: (i: Item) => number; format: (n: number) => string }[] = [
		{ label: 'Clicks', value: (i) => i.summary.clicks, format: formatInt },
		{ label: 'Visitors', value: (i) => i.summary.uniqueVisitors, format: formatInt },
		{ label: 'Leads', value: (i) => i.conversions.leads, format: formatInt },
		{ label: 'Lead rate', value: (i) => i.conversions.leadRate, format: formatPercent },
		{ label: 'Sales', value: (i) => i.conversions.sales, format: formatInt },
		{ label: 'Sale rate', value: (i) => i.conversions.saleRate, format: formatPercent },
		{ label: 'Links', value: (i) => i.campaign.linkCount ?? 0, format: formatInt }
	];
	const best = (items: Item[], f: (i: Item) => number) => Math.max(...items.map(f));
</script>

<nav class="crumbs muted"><a href="/marketing">Marketing campaigns</a> / Compare</nav>
<PageHeader title="Compare campaigns" subtitle="Same period for every campaign, so the figures can be compared.">
	{#snippet actions()}<Select aria-label="Period" bind:value={period} options={periods} />{/snippet}
</PageHeader>

{#if ids.length < 2}
	<Notice title="Pick at least two campaigns"><a href="/marketing">Back to the campaigns</a> and tick 2 to 5 of them.</Notice>
{:else if cmp.error}
	<Notice title="Could not compare">{cmp.error.message}</Notice>
{:else if cmp.data}
	{@const items = cmp.data.items}
	<p class="muted range">{formatDate(cmp.data.range.from)} → {formatDate(cmp.data.range.to)}</p>
	<Card padded={false}>
		<div class="scroll">
			<table class="table">
				<thead>
					<tr><th></th>{#each items as i (i.campaign.id)}<th class="num"><a href="/marketing/{i.campaign.id}">{i.campaign.name}</a></th>{/each}</tr>
				</thead>
				<tbody>
					{#each ROWS as row (row.label)}
						{@const top = best(items, row.value)}
						<tr>
							<td class="muted">{row.label}</td>
							{#each items as i (i.campaign.id)}
								<td class="num" class:best={top > 0 && row.value(i) === top}>{row.format(row.value(i))}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Card>
	<div class="charts">
		{#each items as i (i.campaign.id)}
			<Card title={i.campaign.name}><ClickChart series={i.timeseries} range={cmp.data.range} height={140} /></Card>
		{/each}
	</div>
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	.range { margin: 0; font-size: 13px; }
	.scroll { overflow-x: auto; }
	.best { font-weight: 600; color: var(--teal); }
	th a { color: var(--ink); }
	.charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
</style>
