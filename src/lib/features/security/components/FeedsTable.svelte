<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatInt, formatRelative } from '#lib/utils/format.ts';
	import type { Feed } from '../types.ts';

	let { feeds }: { feeds: Feed[] } = $props();
	const name = (n: string) => n.replace(/^feed:/, '');
</script>

{#if feeds.length}
	<table class="table">
		<thead><tr><th>Feed</th><th class="num">Entries</th><th>Last sync</th><th>Status</th></tr></thead>
		<tbody>
			{#each feeds as f (f.name)}
				<tr>
					<td class="mono">{name(f.name)}</td>
					<td class="num">{formatInt(f.entries)}</td>
					<td class="muted">{f.syncedAt ? formatRelative(f.syncedAt) : 'Never'}</td>
					<td><Badge tone={f.syncedAt ? 'teal' : 'linen'}>{f.syncedAt ? 'Synced' : 'Waiting'}</Badge></td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p class="muted pad">
		No threat feed is enabled. Set <span class="mono">THREAT_FEEDS</span> on the server (for example
		<span class="mono">urlhaus,openphish</span>).
	</p>
{/if}

<style>
	.pad { margin: 0; padding: 20px; font-size: 14px; }
</style>
