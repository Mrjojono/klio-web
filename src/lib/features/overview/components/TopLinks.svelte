<script lang="ts">
	import { formatInt, shortUrl } from '#lib/utils/format.ts';
	import type { TopLink } from '../types.ts';

	let { links }: { links: TopLink[] } = $props();
</script>

{#if links.length}
	<table class="table">
		<thead><tr><th>Link</th><th>Destination</th><th class="num">Clicks</th><th class="num">Visitors</th></tr></thead>
		<tbody>
			{#each links as l (l.linkId)}
				<tr>
					<td><a class="mono" href="/links/{l.code}">/{l.code}</a></td>
					<td class="muted ellipsis">{shortUrl(l.targetUrl, 56)}</td>
					<td class="num">{formatInt(l.clicks)}</td>
					<td class="num">{formatInt(l.uniqueVisitors)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p class="muted empty">No clicks in this period.</p>
{/if}

<style>
	.empty { margin: 0; padding: 20px; font-size: 14px; }
	a { color: var(--ink); }
</style>
