<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import { formatInt, formatMoney } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getConversionsBy } from '../api.ts';
	import { filterHref, toQuery, toSearch, type AnalyticsState, type Dimension } from '../filters.ts';
	import ConversionsBy from './ConversionsBy.svelte';

	/** Ce que les clics rapportent, et d'où viennent ceux qui convertissent. Suit les filtres de la page. */
	let { filters }: { filters: AnalyticsState } = $props();
	const TABS: { key: Dimension; label: string }[] = [
		{ key: 'refererHost', label: 'Referrers' },
		{ key: 'utmSource', label: 'UTM source' },
		{ key: 'utmMedium', label: 'Medium' },
		{ key: 'utmCampaign', label: 'Campaign' },
		{ key: 'country', label: 'Countries' },
		{ key: 'device', label: 'Devices' }
	];
	let dimension = $state<Dimension>('refererHost');
	const conversions = resource(() => getConversionsBy({ ...toQuery(filters), dimension, limit: 8 }));
</script>

<Card title="Conversions" padded={false}>
	{#snippet actions()}
		{#if conversions.data?.items.length}<a class="all" href="/analytics/conversions/{dimension}?{toSearch(filters)}">See all</a>{/if}
	{/snippet}
	{#if conversions.error}
		<p class="muted">Could not load conversions: {conversions.error.message}</p>
	{:else if conversions.data}
		{@const { totals, items } = conversions.data}
		{#if items.length}
			<div class:loading={conversions.loading} aria-busy={conversions.loading}>
				<dl>
					<div><dt>Sales</dt><dd>{formatInt(totals.sales)}</dd></div>
					<div><dt>Leads</dt><dd>{formatInt(totals.leads)}</dd></div>
					{#if totals.custom}<div><dt>Other</dt><dd>{formatInt(totals.custom)}</dd></div>{/if}
					<div><dt>Revenue</dt><dd>{totals.revenue.map((m) => formatMoney(m.amount, m.currency)).join(' · ') || '—'}</dd></div>
				</dl>
				<div class="tabs" role="group" aria-label="Conversions by">
					{#each TABS as t (t.key)}
						<button type="button" aria-pressed={t.key === dimension} onclick={() => (dimension = t.key)}>{t.label}</button>
					{/each}
				</div>
				<ConversionsBy rows={items} dimension={conversions.data.dimension} href={(v) => filterHref(filters, dimension, v)} />
			</div>
		{:else}
			<p class="muted">
				No conversions in this period. Turn on “Track conversions” on a link, then send leads and sales with <span class="mono">POST /api/track/conversion</span>.
			</p>
		{/if}
	{/if}
</Card>

<style>
	p { margin: 0; padding: 20px; font-size: 14px; }
	.loading { opacity: 0.55; }
	.all { font-size: 13px; color: var(--teal); }
	dl { display: flex; flex-wrap: wrap; gap: 12px 40px; margin: 0; padding: 16px 20px; }
	dt { font-size: 13px; color: var(--muted); }
	dd { margin: 2px 0 0; font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }
	.tabs { display: flex; gap: 4px; padding: 0 12px; overflow-x: auto; border-bottom: 1px solid var(--border); }
	button { padding: 12px 8px; font: inherit; font-size: 13px; white-space: nowrap; color: var(--muted); background: none; border: 0; border-bottom: 2px solid transparent; cursor: pointer; }
	button[aria-pressed='true'] { color: var(--ink); font-weight: 600; border-bottom-color: var(--teal); }
	button:focus-visible { outline: 2px solid var(--teal); outline-offset: -2px; }
</style>
