<script lang="ts">
	import { formatCompact, formatDate, shortUrl } from '#lib/utils/format.ts';
	import type { Link } from '../types.ts';
	import StatusBadge from './StatusBadge.svelte';

	let {
		links,
		folders = new Map(),
		ontag
	}: { links: Link[]; folders?: Map<string, string>; ontag?: (tag: string) => void } = $props();
</script>

<div class="scroll">
	<table class="table">
		<thead>
			<tr><th>Short URL</th><th>Destination</th><th class="num">Clicks</th><th>Status</th><th>Created</th></tr>
		</thead>
		<tbody>
			{#each links as link (link.id)}
				<tr>
					<td>
						<a class="mono code" href="/links/{link.code}">/{link.code}</a>
						{#if link.folderId && folders.get(link.folderId)}<div class="folder muted">{folders.get(link.folderId)}</div>{/if}
					</td>
					<td class="dest">
						<span class="muted ellipsis" title={link.targetUrl}>{shortUrl(link.targetUrl)}</span>
						{#if link.tags.length}
							<span class="tags">
								{#each link.tags as t (t)}
									{#if ontag}<button type="button" class="tag" onclick={() => ontag(t)}>{t}</button>{:else}<span class="tag">{t}</span>{/if}
								{/each}
							</span>
						{/if}
					</td>
					<td class="num">{formatCompact(link.clickCount)}</td>
					<td><StatusBadge status={link.status} /></td>
					<td class="muted">{formatDate(link.createdAt)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	table { min-width: 720px; }
	.code { color: var(--ink); text-decoration: none; }
	.code:hover { text-decoration: underline; }
	.folder { font-size: 12px; margin-top: 2px; }
	.dest { max-width: 420px; }
	.dest .ellipsis { display: block; }
	.tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
	.tag { font: inherit; font-size: 11px; padding: 1px 6px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--ink-soft); }
	button.tag { cursor: pointer; min-height: 24px; min-width: 24px; }
	button.tag:hover { border-color: var(--teal); color: var(--teal); }
</style>
