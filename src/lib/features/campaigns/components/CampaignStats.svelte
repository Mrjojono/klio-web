<script lang="ts">
	import StatTile from '#lib/ui/StatTile.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import type { CampaignDetail } from '../types.ts';

	let { stats }: { stats: CampaignDetail['stats'] } = $props();
	const pct = (n: number) => `${n}%`;
	const rate = (n: number, sent: number) => (sent ? `${Math.round((n / sent) * 100)}%` : '—');
</script>

<div class="kpis">
	<StatTile label="Sent" value={formatInt(stats.sent)} hint="of {formatInt(stats.targets)} recipients" />
	<StatTile label="Opened" value={pct(stats.rates.opened)} hint="{formatInt(stats.opened)} people" />
	<StatTile label="Clicked" value={pct(stats.rates.clicked)} hint="{formatInt(stats.clicked)} people" />
	<StatTile label="Reported" value={pct(stats.rates.reported)} hint="the goal: report, don't click" />
</div>

{#if stats.byDepartment.length}
	<table class="table">
		<thead><tr><th>Department</th><th class="num">Sent</th><th class="num">Clicked</th><th class="num">Reported</th></tr></thead>
		<tbody>
			{#each stats.byDepartment as d (d.department)}
				<tr>
					<td>{d.department ?? 'No department'}</td>
					<td class="num">{formatInt(d.sent)}</td>
					<td class="num">{rate(d.clicked, d.sent)}</td>
					<td class="num">{rate(d.reported, d.sent)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}

<style>
	.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
	table { margin-top: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); }
</style>
