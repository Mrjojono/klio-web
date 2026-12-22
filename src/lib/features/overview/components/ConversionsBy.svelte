<script lang="ts">
	import { NETWORK_LABEL } from '#lib/features/links/clickMeta.ts';
	import { formatInt, formatMoney, formatPercent } from '#lib/utils/format.ts';
	import type { Dimension } from '../filters.ts';
	import type { ConversionRow } from '../types.ts';

	/** Sources classées par ventes, puis prospects. `href` : page filtrée sur la valeur. */
	let { rows, dimension, href }: { rows: ConversionRow[]; dimension: Dimension; href: (value: string) => string } = $props();
	const name = (v: string) => (v === 'unknown' ? 'Unknown' : dimension === 'network' ? (NETWORK_LABEL[v] ?? v) : v);
	// Une vente peut venir d'un clic d'avant la période : pas de taux au-delà de 100 %.
	const rate = (r: ConversionRow) => (r.clicks && r.sales <= r.clicks ? formatPercent(r.sales / r.clicks) : '—');
</script>

<div class="scroll">
	<table class="table">
		<thead><tr><th>Value</th><th class="num">Clicks</th><th class="num">Leads</th><th class="num">Sales</th><th class="num">Sales per click</th><th class="num">Revenue</th></tr></thead>
		<tbody>
			{#each rows as r (r.value)}
				<tr>
					<td><a href={href(r.value)}>{name(r.value)}</a></td>
					<td class="num">{formatInt(r.clicks)}</td>
					<td class="num">{formatInt(r.leads)}</td>
					<td class="num">{formatInt(r.sales)}</td>
					<td class="num">{rate(r)}</td>
					<td class="num">{r.revenue.map((m) => formatMoney(m.amount, m.currency)).join(' · ') || '—'}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	a { color: var(--ink); }
</style>
