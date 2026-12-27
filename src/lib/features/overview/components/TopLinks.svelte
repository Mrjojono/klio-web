<script lang="ts">
	import { formatInt, shortUrl } from '#lib/utils/format.ts';
	import type { TopLink } from '../types.ts';

	/** `onfilter` : bouton pour ne garder que ce lien. */
	let { links, onfilter }: { links: TopLink[]; onfilter?: (l: TopLink) => void } = $props();
</script>

{#if links.length}
	<table class="table wrap">
		<thead><tr><th>Link</th><th>Destination</th><th class="num">Clicks</th><th class="num">Visitors</th>{#if onfilter}<th aria-label="Filter"></th>{/if}</tr></thead>
		<tbody>
			{#each links as l (l.linkId)}
				<tr>
					<td><a class="mono" href="/links/{l.code}">/{l.code}</a></td>
					<td class="muted ellipsis">{shortUrl(l.targetUrl, 56)}</td>
					<td class="num">{formatInt(l.clicks)}</td>
					<td class="num">{formatInt(l.uniqueVisitors)}</td>
					{#if onfilter}<td class="num"><button type="button" onclick={() => onfilter(l)} aria-label="Filter by /{l.code}">Filter</button></td>{/if}
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p class="muted empty">No clicks in this period.</p>
{/if}

<style>
	.wrap { position: relative; }
	.empty { margin: 0; padding: 20px; font-size: 14px; }
	a { color: var(--ink); }
	button { border: 0; background: none; font: inherit; font-size: 13px; color: var(--teal); cursor: pointer; min-height: 24px; }
</style>
