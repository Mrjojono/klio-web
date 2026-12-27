<script lang="ts">
	import StatTile from '#lib/ui/StatTile.svelte';
	import { formatCompact, formatDelta, formatInt } from '#lib/utils/format.ts';
	import type { Overview } from '../types.ts';

	let { data, period }: { data: Overview; period: string } = $props();

	// Sans période précédente, pas de pourcentage : on le dit au lieu d'un « vs » sans chiffre.
	const compare = (now: number, before: number) => (formatDelta(now, before) ? period : 'No earlier clicks to compare');
</script>

<div class="kpis">
	<StatTile label="Clicks" value={formatCompact(data.summary.clicks)} delta={formatDelta(data.summary.clicks, data.previous.clicks)} hint={compare(data.summary.clicks, data.previous.clicks)} />
	<StatTile
		label="Visitors"
		value={formatCompact(data.summary.uniqueVisitors)}
		delta={formatDelta(data.summary.uniqueVisitors, data.previous.uniqueVisitors)}
		hint={compare(data.summary.uniqueVisitors, data.previous.uniqueVisitors)}
	/>
	<StatTile label="Active links" value={formatInt(data.links.active)} hint="of {formatInt(data.links.total)} links" />
	<StatTile label="Bot clicks filtered" value={formatCompact(data.summary.botClicks)} hint="not counted" />
</div>

<style>
	.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
</style>
