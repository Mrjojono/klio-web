<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { listFolders } from '#lib/features/links/groups.ts';
	import { getMarketingCampaign } from '#lib/features/marketing/api.ts';
	import { getConversionsBy, getOverview } from '#lib/features/overview/api.ts';
	import PeriodFilter from '#lib/features/overview/components/PeriodFilter.svelte';
	import ScopeFilter from '#lib/features/overview/components/ScopeFilter.svelte';
	import TrendChart from '#lib/features/overview/components/TrendChart.svelte';
	import { FILTER_LABEL, parseState, periodLabel, toQuery, toSearch, valueLabel, type AnalyticsState, type Dimension } from '#lib/features/overview/filters.ts';
	import ScheduledReports from '#lib/features/reports/components/ScheduledReports.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { formatDateTime, formatDelta, formatInt, formatMoney } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { utcNote } from '#lib/utils/timeZone.ts';

	/** Rapport à remettre à un client : à imprimer (PDF), avec la période précédente en regard. */
	const filters = $derived(parseState(page.url.searchParams));
	const overview = resource(() => getOverview({ ...toQuery(filters), limit: 10 } as never));
	const conversions = resource(() => getConversionsBy({ ...toQuery(filters), dimension: 'refererHost', limit: 5 }));
	const scope = resource(async () => {
		if (filters.campaignId) return `Campaign: ${(await getMarketingCampaign(filters.campaignId)).name}`;
		if (filters.folderId) return `Folder: ${(await listFolders()).find((f) => f.id === filters.folderId)?.name ?? '—'}`;
		return 'All links';
	});

	/** Un rapport filtré doit le dire : sinon le lecteur croit voir tout le trafic. */
	const filtered = $derived([
		...Object.entries(filters.dimensions).map(([d, value]) => `${FILTER_LABEL[d as Dimension]}: ${valueLabel(d as Dimension, value!)}`),
		...(filters.linkId ? ['One link only'] : []),
		...(filters.qrPlaceId ? ['One QR place only'] : []),
		...(filters.area ? ['Selected map area only'] : [])
	]);

	function update(patch: Partial<AnalyticsState>) {
		goto(`/analytics/report?${toSearch({ ...filters, ...patch })}`, { reset: false });
	}
	const BREAKDOWNS = [
		{ key: 'country', title: 'Countries' },
		{ key: 'refererHost', title: 'Referrers' },
		{ key: 'device', title: 'Devices' }
	] as const;
</script>

<nav class="crumbs muted no-print"><a href="/analytics?{toSearch(filters)}">Analytics</a> / Report</nav>
<PageHeader title="Report" subtitle={[session.workspace?.name ?? 'Klio', scope.data ?? '…', periodLabel(filters), ...filtered].join(' · ')} />

<div class="tools no-print">
	<PeriodFilter {filters} onchange={update} />
	<ScopeFilter bind:folderId={() => filters.folderId, (v) => update({ folderId: v, campaignId: '' })} bind:campaignId={() => filters.campaignId, (v) => update({ campaignId: v, folderId: '' })} />
	<Button disabled={!overview.data} onclick={() => window.print()}>Print or save as PDF</Button>
</div>

{#if overview.error}
	<Notice title="Could not build the report">{overview.error.message}</Notice>
{:else if overview.data}
	{@const r = overview.data}
	{@const note = utcNote(r.range.timeZone, r.range.interval)}
	<div class="report" class:loading={overview.loading} aria-busy={overview.loading}>
		<dl class="kpis">
			{#each [{ label: 'Clicks', now: r.summary.clicks, before: r.previous.clicks }, { label: 'Visitors', now: r.summary.uniqueVisitors, before: r.previous.uniqueVisitors }] as k (k.label)}
				<div>
					<dt>{k.label}</dt>
					<dd>{formatInt(k.now)}</dd>
					<dd class="muted delta">{formatDelta(k.now, k.before) ? `${formatDelta(k.now, k.before)} vs previous period` : 'No earlier clicks to compare'}</dd>
				</div>
			{/each}
			<div><dt>Bot clicks filtered out</dt><dd>{formatInt(r.summary.botClicks)}</dd></div>
		</dl>

		<Card title="Clicks over time">
			<TrendChart series={r.timeseries} previous={r.previousTimeseries} interval={r.range.interval} timeZone={r.range.timeZone} metric="clicks" />
			{#if note}<p class="muted">{note}</p>{/if}
		</Card>

		<Card title="Top links" padded={false}>
			{#if r.topLinks.length}
				<table>
					<thead><tr><th>Link</th><th>Destination</th><th class="num">Clicks</th><th class="num">Visitors</th></tr></thead>
					<tbody>
						{#each r.topLinks as l (l.linkId)}
							<tr><td class="mono">/{l.code}</td><td class="wrap">{l.targetUrl}</td><td class="num">{formatInt(l.clicks)}</td><td class="num">{formatInt(l.uniqueVisitors)}</td></tr>
						{/each}
					</tbody>
				</table>
			{:else}
				<p class="pad muted">No click in this period.</p>
			{/if}
		</Card>

		<div class="grid">
			{#each BREAKDOWNS as b (b.key)}
				<Card title={b.title} padded={false}>
					{#if r.breakdowns[b.key].length}
						<table>
							<tbody>
								{#each r.breakdowns[b.key].slice(0, 5) as row (row.value)}
									<tr><td class="wrap">{row.value === 'unknown' ? 'Unknown' : row.value}</td><td class="num">{formatInt(row.clicks)}</td></tr>
								{/each}
							</tbody>
						</table>
					{:else}
						<p class="pad muted">No data.</p>
					{/if}
				</Card>
			{/each}
		</div>

		{#if conversions.data?.items.length}
			{@const t = conversions.data.totals}
			<Card title="Conversions">
				<p>
					Sales: {formatInt(t.sales)} · Leads: {formatInt(t.leads)} · Revenue: {t.revenue.map((m) => formatMoney(m.amount, m.currency)).join(' · ') || '—'}
				</p>
			</Card>
		{:else if conversions.error}
			<Notice title="Conversions are missing from this report">{conversions.error.message}</Notice>
		{/if}

		<p class="muted small">Generated {formatDateTime(new Date().toISOString())} with Klio. {r.range.includeBots ? 'Robot clicks are included in' : 'Robots are excluded from'} the figures above.</p>
	</div>
{/if}

<div class="no-print"><ScheduledReports campaignId={filters.campaignId} folderId={filters.folderId} /></div>

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	.tools { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
	.report { display: flex; flex-direction: column; gap: 16px; }
	.loading { opacity: 0.55; }
	.kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 0; }
	.kpis div { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 14px 18px; }
	.kpis dt { font-size: 13px; color: var(--muted); }
	.kpis dd { margin: 4px 0; font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums; }
	.kpis dd.delta { margin: 0; font-size: 12px; font-weight: 400; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
	table { width: 100%; border-collapse: collapse; font-size: 14px; }
	th, td { padding: 8px 16px; text-align: left; }
	tbody tr + tr td { border-top: 1px solid var(--border); }
	th { font-size: 12px; font-weight: 500; color: var(--muted); }
	.num { text-align: right; font-variant-numeric: tabular-nums; }
	.wrap { overflow-wrap: anywhere; }
	.pad { margin: 0; padding: 16px; font-size: 13px; }
	.small { font-size: 12px; margin: 0; }
	@media (max-width: 800px) { .kpis, .grid { grid-template-columns: 1fr; } }
	@media print {
		.no-print { display: none; }
		/* Sans cela, le navigateur retire les barres du graphique à l'impression. */
		.report { print-color-adjust: exact; -webkit-print-color-adjust: exact; font-size: 11px; }
		.report :global(table) { font-size: 11px; }
		.report :global(tr) { break-inside: avoid; }
		.kpis, .grid { grid-template-columns: repeat(3, 1fr); }
	}
</style>
