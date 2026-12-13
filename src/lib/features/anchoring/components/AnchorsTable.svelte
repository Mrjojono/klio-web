<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import type { Tone } from '#lib/ui/tone.ts';
	import { formatDateTime, formatInt, shortHash } from '#lib/utils/format.ts';
	import type { Anchor } from '../types.ts';

	let { anchors }: { anchors: Anchor[] } = $props();

	const STATUS: Record<string, { label: string; tone: Tone }> = {
		COMMITTED: { label: 'In database', tone: 'stone' },
		SUBMITTED: { label: 'Submitted', tone: 'linen' },
		CONFIRMED: { label: 'Confirmed', tone: 'teal' },
		FAILED: { label: 'Failed', tone: 'red' }
	};
	const status = (s: string) => STATUS[s] ?? { label: s, tone: 'stone' as Tone };
</script>

<table class="table">
	<thead><tr><th>Merkle root</th><th class="num">Clicks</th><th class="num">Audit</th><th>Status</th><th>Transaction</th><th>Created</th></tr></thead>
	<tbody>
		{#each anchors as a (a.id)}
			<tr>
				<td class="mono">{shortHash(a.merkleRoot, 6)}</td>
				<td class="num">{formatInt(a.leafCount - a.auditCount)}</td>
				<td class="num">{formatInt(a.auditCount)}</td>
				<td><Badge tone={status(a.status).tone}>{status(a.status).label}</Badge></td>
				<td class="mono">
					{#if a.explorerUrl}<a href={a.explorerUrl} target="_blank" rel="noreferrer">{shortHash(a.txHash ?? '', 6)} ↗</a>
					{:else if a.txHash}{shortHash(a.txHash, 6)}
					{:else}<span class="muted" title={a.error ?? ''}>{a.error ? 'error' : '—'}</span>{/if}
				</td>
				<td class="muted">{formatDateTime(a.createdAt)}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	a { color: var(--ink); }
	td.mono { white-space: nowrap; }
</style>
