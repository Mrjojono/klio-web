<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { formatDateTime, formatInt } from '#lib/utils/format.ts';
	import type { ClickSpike } from '../types.ts';

	let { spikes, onreview, busy = null }: {
		spikes: ClickSpike[];
		/** Absent : lecture seule. */
		onreview?: (spike: ClickSpike) => void;
		busy?: string | null;
	} = $props();

	const usual = (n: number) => (n < 1 ? 'less than 1' : formatInt(Math.round(n)));
	const bots = (s: ClickSpike) => Math.round((s.peakBotClicks / s.peakClicks) * 100);
	const origins = (s: ClickSpike) => [s.topCountry, s.topReferer, s.topNetwork].filter(Boolean).join(' · ') || '—';
</script>

<div class="scroll">
	<table class="table">
		<thead><tr><th>Link</th><th>Peak in 10 min</th><th>Usually</th><th>Bots</th><th>Mostly from</th><th>Started</th><th></th></tr></thead>
		<tbody>
			{#each spikes as s (s.id)}
				<tr>
					<td><a class="mono" href="/links/{s.link.code}">/{s.link.code}</a>{#if s.link.title}<div class="muted small">{s.link.title}</div>{/if}</td>
					<td><strong>{formatInt(s.peakClicks)}</strong> clicks</td>
					<td class="muted">{usual(s.usualClicks)}</td>
					<td>{bots(s)}%</td>
					<td class="muted">{origins(s)}</td>
					<td class="muted">{formatDateTime(s.startedAt)}{#if !s.endedAt}<div><Badge tone="linen">Ongoing</Badge></div>{/if}</td>
					<td class="end">
						{#if s.reviewedAt}<span class="muted">Reviewed</span>
						{:else if onreview}<Button size="sm" variant="ghost" loading={busy === s.id} onclick={() => onreview(s)}>Mark as reviewed</Button>{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	.small { font-size: 12px; }
	.end { text-align: right; white-space: nowrap; }
</style>
