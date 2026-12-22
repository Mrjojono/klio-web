<script lang="ts">
	import { NETWORK_LABEL } from '#lib/features/links/clickMeta.ts';
	import { formatInt, formatPercent } from '#lib/utils/format.ts';
	import { breakdownCsvUrl } from '../api.ts';
	import { DIMENSION_LABEL, toQuery, toSearch, type AnalyticsState, type Dimension } from '../filters.ts';
	import type { Overview } from '../types.ts';

	/** Une carte, plusieurs dimensions. Cliquer sur une ligne filtre toute la page. */
	let { title, tabs, data, filters, onfilter }: {
		title: string;
		tabs: { key: Dimension; label: string }[];
		data: Overview;
		filters: AnalyticsState;
		onfilter: (dimension: Dimension, value: string) => void;
	} = $props();

	let picked = $state<Dimension | null>(null);
	const current = $derived(tabs.find((t) => t.key === picked)?.key ?? tabs[0]!.key);
	const rows = $derived(data.breakdowns[current]);
	const total = $derived(Math.max(1, data.summary.clicks));
	// Aucune donnée connue : dire pourquoi plutôt que « Unknown 100% ».
	const blank = $derived(!filters.dimensions[current] && rows.every((r) => r.value === 'unknown'));
	const name = (value: string) => (value === 'unknown' || !value ? 'Unknown' : current === 'network' ? (NETWORK_LABEL[value] ?? value) : value);
</script>

<section class="card" aria-label={title}>
	<header>
		<div class="tabs" role="group" aria-label="{title} by">
			{#each tabs as t (t.key)}
				<button type="button" aria-pressed={t.key === current} onclick={() => (picked = t.key)}>{t.label}</button>
			{/each}
		</div>
	</header>
	<ul>
		{#if blank}
			<li class="empty muted">No {DIMENSION_LABEL[current].toLowerCase()} known for these clicks.</li>
		{:else}
			{#each rows as r (r.value)}
				<li>
					<button type="button" class="row" title="Show only {name(r.value)}" aria-pressed={filters.dimensions[current] === r.value} onclick={() => onfilter(current, r.value)}>
						<span class="bar" style:width="{(r.clicks / total) * 100}%"></span>
						<span class="value">{name(r.value)}</span>
						<span class="num">{formatInt(r.clicks)}</span>
						<span class="pct muted">{formatPercent(r.clicks / total)}</span>
					</button>
				</li>
			{/each}
		{/if}
	</ul>
	{#if !blank}
		<footer>
			<a href="/analytics/breakdown/{current}?{toSearch(filters)}">See all</a>
			<a href={breakdownCsvUrl({ ...toQuery(filters), dimension: current })} download>Export CSV</a>
		</footer>
	{/if}
</section>

<style>
	.card { display: flex; flex-direction: column; min-width: 0; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); }
	header { border-bottom: 1px solid var(--border); padding: 0 12px; overflow-x: auto; }
	.tabs { display: flex; gap: 4px; }
	button { border: 0; background: none; font: inherit; color: inherit; cursor: pointer; }
	.tabs button { padding: 12px 8px; font-size: 13px; white-space: nowrap; color: var(--muted); border-bottom: 2px solid transparent; }
	.tabs button[aria-pressed='true'] { color: var(--ink); font-weight: 600; border-bottom-color: var(--teal); }
	button:focus-visible { outline: 2px solid var(--teal); outline-offset: -2px; }
	ul { list-style: none; flex: 1; margin: 0; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
	.row { position: relative; width: 100%; display: flex; align-items: center; gap: 8px; padding: 6px 10px; font-size: 14px; text-align: left; border-radius: var(--radius-sm); }
	.row:hover, .row[aria-pressed='true'] { box-shadow: inset 0 0 0 1px var(--teal); }
	.bar { position: absolute; inset: 0 auto 0 0; border-radius: var(--radius-sm); background: var(--teal-tint); }
	.value, .num, .pct { position: relative; }
	.value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.num, .pct { font-variant-numeric: tabular-nums; }
	.pct { width: 52px; text-align: right; font-size: 12px; }
	.empty { padding: 8px 10px; font-size: 14px; }
	footer { display: flex; justify-content: space-between; padding: 10px 22px; border-top: 1px solid var(--border); font-size: 13px; }
	footer a { color: var(--teal); }
</style>
