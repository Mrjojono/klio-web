<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { formatRelative } from '#lib/utils/format.ts';
	import type { AbuseReport } from '../types.ts';

	let { reports, onresolve, busy = null }: {
		reports: AbuseReport[];
		/** Absent : lecture seule. */
		onresolve?: (report: AbuseReport, action: 'dismiss' | 'block') => void;
		busy?: string | null;
	} = $props();

	const STATUS = { OPEN: 'linen', DISMISSED: 'stone', ACTIONED: 'red' } as const;
	const LABEL = { OPEN: 'Open', DISMISSED: 'Dismissed', ACTIONED: 'Link blocked' } as const;
</script>

<table class="table">
	<thead><tr><th>Reason</th><th>Link</th><th>Details</th><th>Received</th><th>Status</th><th></th></tr></thead>
	<tbody>
		{#each reports as r (r.id)}
			<tr>
				<td><span class="reason">{r.reason}</span></td>
				<td>{#if r.linkCode}<a class="mono" href="/links/{r.linkCode}">/{r.linkCode}</a>{:else}<span class="muted">Deleted link</span>{/if}</td>
				<td class="muted ellipsis">{r.details ?? '—'}</td>
				<td class="muted">{formatRelative(r.createdAt)}</td>
				<td><Badge tone={STATUS[r.status]}>{LABEL[r.status]}</Badge></td>
				<td class="end">
					{#if r.status === 'OPEN' && onresolve}
						<Button size="sm" variant="ghost" disabled={busy === r.id} onclick={() => onresolve(r, 'dismiss')}>Dismiss</Button>
						<Button size="sm" variant="danger" loading={busy === r.id} onclick={() => onresolve(r, 'block')}>Block link</Button>
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.reason { text-transform: capitalize; font-weight: 500; }
	.end { display: flex; gap: 6px; justify-content: flex-end; }
	a { color: var(--ink); }
</style>
