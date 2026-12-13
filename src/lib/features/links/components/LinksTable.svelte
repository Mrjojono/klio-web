<script lang="ts">
	import { formatCompact, formatDate, shortUrl } from '#lib/utils/format.ts';
	import type { Link } from '../types.ts';
	import StatusBadge from './StatusBadge.svelte';

	let { links }: { links: Link[] } = $props();
</script>

<div class="scroll">
	<table class="table">
		<thead>
			<tr><th>Short URL</th><th>Destination</th><th class="num">Clicks</th><th>Status</th><th>Created</th></tr>
		</thead>
		<tbody>
			{#each links as link (link.id)}
				<tr>
					<td><a class="mono code" href="/links/{link.code}">/{link.code}</a></td>
					<td class="muted ellipsis" title={link.targetUrl}>{shortUrl(link.targetUrl)}</td>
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
</style>
