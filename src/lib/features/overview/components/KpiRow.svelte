<script lang="ts">
	import StatTile from '#lib/ui/StatTile.svelte';
	import { formatCompact, formatDelta, formatInt } from '#lib/utils/format.ts';
	import type { Overview } from '../types.ts';

	let { data, period }: { data: Overview; period: string } = $props();
</script>

<div class="kpis">
	<StatTile label="Clicks" value={formatCompact(data.summary.clicks)} delta={formatDelta(data.summary.clicks, data.previous.clicks)} hint={period} />
	<StatTile
		label="Visitors"
		value={formatCompact(data.summary.uniqueVisitors)}
		delta={formatDelta(data.summary.uniqueVisitors, data.previous.uniqueVisitors)}
		hint={period}
	/>
	<StatTile label="Active links" value={formatInt(data.links.active)} hint="of {formatInt(data.links.total)} links" />
	<StatTile label="Bot clicks filtered" value={formatCompact(data.summary.botClicks)} hint="not counted" />
</div>

<style>
	.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
</style>
