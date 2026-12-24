<script lang="ts">
	import { formatCompact, formatInt } from '#lib/utils/format.ts';
	import { spikesByBucket, type SpikeMark } from '../spikes.ts';
	import type { Overview } from '../types.ts';

	type Point = Overview['timeseries'][number];
	/** Période en barres, période précédente en ligne, alignées par position. */
	let { series, previous, interval, timeZone = 'UTC', metric, spikes = [] }: {
		series: Point[];
		previous: Point[];
		interval: Overview['range']['interval'];
		/** Fuseau dans lequel l'API a découpé les jours. */
		timeZone?: string;
		metric: 'clicks' | 'uniqueVisitors';
		spikes?: SpikeMark[];
	} = $props();

	const unit = $derived(metric === 'clicks' ? 'clicks' : 'visitors');
	const before = $derived(series.map((_, i) => previous[i]?.[metric] ?? 0));
	const max = $derived(niceMax(Math.max(1, ...series.map((p) => p[metric]), ...before)));
	const path = $derived(before.map((v, i) => `${i ? 'L' : 'M'}${((i + 0.5) / series.length) * 100} ${100 - (v / max) * 100}`).join(' '));
	let active = $state<number | null>(null);
	const at = $derived(active != null && active < series.length ? active : null);

	/** Graduation haute ronde, dont la moitié reste entière. */
	function niceMax(v: number) {
		const p = 10 ** Math.floor(Math.log10(v));
		return Math.max(2, ((p >= 10 ? [1, 2, 3, 4, 5, 6, 8, 10] : [1, 2, 4, 6, 8, 10]).find((m) => m * p >= v) ?? 10) * p);
	}
	// Jours, semaines et mois se lisent dans le fuseau où l'API les a découpés ; les heures en heure locale.
	function label(iso: string) {
		const d = new Date(iso);
		if (interval === 'hour') return d.toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
		if (interval === 'month') return d.toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone });
		const day = d.toLocaleDateString('en', { weekday: interval === 'day' ? 'short' : undefined, month: 'short', day: 'numeric', timeZone });
		return interval === 'week' ? `Week of ${day}` : day;
	}
	function point(e: PointerEvent & { currentTarget: HTMLElement }) {
		const box = e.currentTarget.getBoundingClientRect();
		active = Math.min(series.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * series.length)));
	}
	function key(e: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		if (!step) return;
		e.preventDefault();
		active = Math.min(series.length - 1, Math.max(0, (at ?? (step > 0 ? -1 : series.length)) + step));
	}
	const marks = $derived(spikesByBucket(series.map((p) => p.bucket), spikes));
	const SHOWN = 3;
	const spikeText = (s: SpikeMark) => `/${s.link.code}: ${formatInt(s.peakClicks)} clicks in 10 min`;
	const total = $derived(series.reduce((n, p) => n + p[metric], 0));
	const summary = $derived(at == null ? `${unit} over time, ${series.length} points. Use the arrow keys to read them.` : `${label(series[at]!.bucket)}: ${formatInt(series[at]![metric])} ${unit}, previous period ${formatInt(before[at]!)}${marks.get(at)?.length ? `. Unusual clicks on ${marks.get(at)!.slice(0, SHOWN).map(spikeText).join(', ')}` : ''}`);
</script>

<div class="legend muted"><span><i class="bar-key"></i>This period</span><span><i class="line-key"></i>Previous period</span>{#if marks.size}<a href="/alerts"><i class="spike-key"></i>Unusual clicks</a>{/if}</div>
<div class="frame">
	<div class="scale muted" aria-hidden="true"><span>{formatCompact(max)}</span><span>{formatCompact(max / 2)}</span><span>0</span></div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div class="plot" role="application" tabindex="0" aria-label="{summary}"
		onpointermove={point} onpointerdown={point} onpointerleave={() => (active = null)} onkeydown={key} onblur={() => (active = null)}>
		{#each series as p, i (p.bucket)}
			<div class="col" class:on={i === at}><span class="bar" style:height="{(p[metric] / max) * 100}%"></span></div>
		{/each}
		<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="halo" d={path} /><path d={path} /></svg>
		{#each marks.keys() as i (i)}<i class="spike-key mark" style:left="{((i + 0.5) / series.length) * 100}%" aria-hidden="true"></i>{/each}
		{#if !total}<p class="none muted">No {unit} in this period.</p>{/if}
		{#if at != null}
			{@const x = ((at + 0.5) / series.length) * 100}
			<div class="tip" class:left={x > 60} style:left="{x}%">
				<span class="muted">{label(series[at]!.bucket)}</span>
				<span><i class="bar-key"></i><strong>{formatInt(series[at]![metric])}</strong> {unit}</span>
				{#if previous[at]}<span class="muted"><i class="line-key"></i><strong>{formatInt(before[at]!)}</strong> {label(previous[at]!.bucket)}</span>{/if}
				{#each (marks.get(at) ?? []).slice(0, SHOWN) as s, n (n)}<span class="unusual"><i class="spike-key"></i>{spikeText(s)}</span>{/each}
				{#if (marks.get(at)?.length ?? 0) > SHOWN}<span class="muted">and {marks.get(at)!.length - SHOWN} more</span>{/if}
			</div>
		{/if}
	</div>
</div>
{#if series.length}<div class="axis muted"><span>{label(series[0]!.bucket)}</span><span>{label(series.at(-1)!.bucket)}</span></div>{/if}

<style>
	.legend { display: flex; gap: 16px; font-size: 12px; margin-bottom: 18px; }
	.legend a { color: inherit; }
	.legend span, .legend a, .tip span { display: flex; align-items: center; gap: 6px; }
	.bar-key { width: 10px; height: 10px; border-radius: 2px; background: var(--teal); }
	.line-key { width: 12px; height: 2px; background: var(--muted); }
	/* Losange, pas seulement une couleur : reconnaissable sans distinguer les teintes. */
	.spike-key { flex: none; width: 8px; height: 8px; margin: 0 2px; border-radius: 1px; background: var(--linen-ink); transform: rotate(45deg); }
	.mark { position: absolute; top: -13px; margin: 0 0 0 -4px; pointer-events: none; }
	.unusual { color: var(--linen-ink); }
	.frame { display: flex; gap: 10px; }
	.scale { display: flex; flex-direction: column; justify-content: space-between; margin: -7px 0; font-size: 11px; line-height: 14px; text-align: right; min-width: 26px; font-variant-numeric: tabular-nums; }
	.plot { position: relative; flex: 1; min-width: 0; height: 220px; display: flex; touch-action: pan-y; border-bottom: 1px solid var(--border);
		background: linear-gradient(var(--border), var(--border)) 0 0 / 100% 1px no-repeat, linear-gradient(var(--border), var(--border)) 0 50% / 100% 1px no-repeat; }
	.col { flex: 1; min-width: 0; display: flex; align-items: flex-end; justify-content: center; padding: 0 1px; }
	.col.on { background: var(--teal-tint); }
	.bar { width: 100%; max-width: 40px; border-radius: 4px 4px 0 0; background: var(--teal); }
	svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
	path { fill: none; stroke: var(--muted); stroke-width: 2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
	path.halo { stroke: var(--surface); stroke-width: 6; }
	.none { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; font-size: 14px; }
	.tip { position: absolute; top: 8px; z-index: 1; margin-left: 12px; display: flex; flex-direction: column; gap: 4px; padding: 8px 12px; font-size: 12px; white-space: nowrap; pointer-events: none;
		background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); box-shadow: 0 4px 14px rgb(0 0 0 / 8%); }
	.tip.left { transform: translateX(calc(-100% - 24px)); }
	.axis { display: flex; justify-content: space-between; margin: 6px 0 0 36px; font-size: 12px; }
</style>
