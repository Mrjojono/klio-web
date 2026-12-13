<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatRelative } from '#lib/utils/format.ts';
	import type { SecurityEvent } from '../types.ts';
	import { ACTION } from '../verdict.ts';

	let { events }: { events: SecurityEvent[] } = $props();
</script>

<div class="scroll">
	<table class="table">
		<thead><tr><th>Decision</th><th>Host</th><th class="num">Score</th><th>Source</th><th>When</th></tr></thead>
		<tbody>
			{#each events as e (e.id)}
				<tr>
					<td><Badge tone={ACTION[e.action].tone}>{ACTION[e.action].label}</Badge></td>
					<td class="mono ellipsis" title={e.url}>{e.host}</td>
					<td class="num">{e.score}</td>
					<td class="muted">{e.source === 'safelink' ? 'E-mail link' : 'Short link'}</td>
					<td class="muted">{formatRelative(e.createdAt)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	table { min-width: 640px; }
</style>
