<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatRelative } from '#lib/utils/format.ts';
	import type { Delivery } from '../types.ts';

	let { deliveries, onretry }: { deliveries: Delivery[]; onretry?: (d: Delivery) => void } = $props();
	const TONE = { DELIVERED: 'teal', FAILED: 'red', PENDING: 'stone' } as const;
</script>

<div class="scroll">
	<table>
		<thead>
			<tr><th>Status</th><th>Link</th><th>Sent to</th><th>Event</th><th>Attempts</th><th>Last error</th><th>When</th><th></th></tr>
		</thead>
		<tbody>
			{#each deliveries as d (d.id)}
				<tr>
					<td><Badge tone={TONE[d.status]}>{d.status.toLowerCase()}</Badge></td>
					<td>{#if d.linkCode}<a class="mono" href="/links/{d.linkCode}">/{d.linkCode}</a>{:else}<span class="muted">—</span>{/if}</td>
					<td class="muted">{d.endpointHost ?? 'Link webhook'}</td>
					<td class="mono">{d.event}</td>
					<td>{d.attempts}</td>
					<td class="muted ellipsis">{d.lastError ?? '—'}</td>
					<td class="muted">{formatRelative(d.createdAt)}</td>
					<td class="end">
						{#if d.status === 'FAILED' && onretry}<button class="link" onclick={() => onretry(d)}>Retry</button>{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	table { width: 100%; border-collapse: collapse; font-size: 13px; }
	th { text-align: left; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); font-weight: 600; padding: 12px 16px; border-bottom: 1px solid var(--border); }
	td { padding: 12px 16px; border-bottom: 1px solid var(--border-soft); vertical-align: middle; }
	tr:last-child td { border-bottom: 0; }
	.ellipsis { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.end { text-align: right; }
	.link { border: 0; background: none; color: var(--teal-ink); font: inherit; cursor: pointer; text-decoration: underline; }
	a { color: var(--teal-ink); }
</style>
