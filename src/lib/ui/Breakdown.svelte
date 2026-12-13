<script lang="ts">
	import { formatInt } from '#lib/utils/format.ts';

	let { rows, empty = 'No data yet' }: { rows: { value: string; clicks: number }[]; empty?: string } = $props();
	const max = $derived(Math.max(1, ...rows.map((r) => r.clicks)));
</script>

{#if rows.length}
	<ul>
		{#each rows as row (row.value)}
			<li>
				<span class="bar" style:width="{(row.clicks / max) * 100}%"></span>
				<span class="value">{row.value || 'Unknown'}</span>
				<span class="num">{formatInt(row.clicks)}</span>
			</li>
		{/each}
	</ul>
{:else}
	<p class="muted">{empty}</p>
{/if}

<style>
	ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
	li { position: relative; display: flex; justify-content: space-between; padding: 6px 10px; border-radius: var(--radius-sm); }
	.bar { position: absolute; inset: 0 auto 0 0; border-radius: var(--radius-sm); background: var(--teal-tint); }
	.value, .num { position: relative; }
	.num { font-variant-numeric: tabular-nums; }
	p { margin: 0; }
</style>
