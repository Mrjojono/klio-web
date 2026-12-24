<script lang="ts">
	import { formatInt } from '#lib/utils/format.ts';
	import { utcNote } from '#lib/utils/timeZone.ts';

	let { series, range, height = 180 }: {
		series: { bucket: string; clicks: number }[];
		/** Découpage choisi par l'API : intervalle et fuseau des jours. */
		range: { interval: string; timeZone: string };
		height?: number;
	} = $props();
	const note = $derived(utcNote(range.timeZone, range.interval));

	const max = $derived(Math.max(1, ...series.map((p) => p.clicks)));
	const label = (iso: string) =>
		new Date(iso).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: range.interval === 'hour' ? undefined : range.timeZone });
</script>

<!-- Barres simples en CSS : pas de bibliothèque de graphiques tant que ce n'est pas nécessaire. -->
<div class="chart" style:height="{height}px" role="img" aria-label="Clicks over time">
	{#each series as point (point.bucket)}
		<div class="col" title="{label(point.bucket)} · {formatInt(point.clicks)} clicks">
			<span class="bar" style:height="{(point.clicks / max) * 100}%"></span>
		</div>
	{/each}
</div>
{#if series.length}
	<div class="axis muted"><span>{label(series[0].bucket)}</span><span>{label(series.at(-1)!.bucket)}</span></div>
{/if}
{#if note}<p class="muted note">{note}</p>{/if}

<style>
	.chart { display: flex; align-items: flex-end; justify-content: space-between; gap: 3px; border-bottom: 1px solid var(--border); }
	.col { flex: 1; max-width: 56px; height: 100%; display: flex; align-items: flex-end; }
	.bar { width: 100%; min-height: 2px; border-radius: 3px 3px 0 0; background: var(--teal); opacity: 0.85; }
	.col:hover .bar { opacity: 1; }
	.note { margin: 6px 0 0; font-size: 12px; }
	.axis { display: flex; justify-content: space-between; margin-top: 6px; font-size: 12px; }
</style>
