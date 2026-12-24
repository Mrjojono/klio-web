<script lang="ts">
	import { formatCompact, formatDelta, formatPercent } from '#lib/utils/format.ts';
	import { utcNote } from '#lib/utils/timeZone.ts';
	import type { SpikeMark } from '../spikes.ts';
	import type { Overview } from '../types.ts';
	import TrendChart from './TrendChart.svelte';

	/** Chiffres clés : cliquer sur l'un d'eux l'affiche dans le graphique. */
	let { data, spikes = [] }: { data: Overview; spikes?: SpikeMark[] } = $props();
	let metric = $state<'clicks' | 'uniqueVisitors'>('clicks');
	const METRICS = [
		{ key: 'clicks', label: 'Clicks' },
		{ key: 'uniqueVisitors', label: 'Visitors' }
	] as const;
	const note = $derived(utcNote(data.range.timeZone, data.range.interval));
	const bots = $derived(data.summary.botClicks);
	const seen = $derived(data.range.includeBots ? data.summary.clicks : data.summary.clicks + bots);
</script>

<section class="card">
	<div class="metrics">
		{#each METRICS as m (m.key)}
			{@const delta = formatDelta(data.summary[m.key], data.previous[m.key])}
			<button type="button" aria-pressed={metric === m.key} onclick={() => (metric = m.key)}>
				<span class="label">{m.label}</span>
				<span class="value">{m.key === 'uniqueVisitors' && data.summary.uniqueVisitorsEstimated ? '≈ ' : ''}{formatCompact(data.summary[m.key])}</span>
				<span class="hint">{#if delta}<b class:down={delta.startsWith('-')}>{delta}</b> vs previous period{:else}No earlier clicks to compare{/if}</span>
			</button>
		{/each}
		<div class="stat">
			<span class="label">{data.range.includeBots ? 'Bot clicks included' : 'Bot clicks filtered'}</span>
			<span class="value">{formatCompact(bots)}</span>
			<span class="hint">{seen ? formatPercent(bots / seen) : '0%'} of all traffic</span>
		</div>
	</div>
	<div class="body">
		<TrendChart series={data.timeseries} previous={data.previousTimeseries} interval={data.range.interval} timeZone={data.range.timeZone} {metric} {spikes} />
		{#if note}<p class="hint">{note}</p>{/if}
	</div>
</section>

<style>
	.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
	.metrics { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1px solid var(--border); }
	button, .stat { display: flex; flex-direction: column; gap: 4px; padding: 16px 20px; text-align: left; border: 0; border-right: 1px solid var(--border); background: none; font: inherit; color: inherit; }
	.stat { border-right: 0; }
	button { cursor: pointer; border-bottom: 2px solid transparent; }
	button:hover { background: var(--teal-tint); }
	button[aria-pressed='true'] { border-bottom-color: var(--teal); }
	button:focus-visible { outline: 2px solid var(--teal); outline-offset: -2px; }
	.label { font-size: 13px; color: var(--muted); }
	.value { font-size: 28px; font-weight: 600; font-variant-numeric: tabular-nums; }
	.hint { font-size: 12px; color: var(--muted); }
	b { color: var(--teal-ink); }
	b.down { color: var(--red); }
	.body { padding: 18px 20px; }
	.body p { margin: 8px 0 0; }
	@media (max-width: 640px) { button, .stat { padding: 12px; } .value { font-size: 20px; } }
</style>
