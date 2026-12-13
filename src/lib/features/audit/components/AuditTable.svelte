<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatDateTime, shortHash } from '#lib/utils/format.ts';
	import type { AuditEntry } from '../types.ts';
	import ProofCheck from './ProofCheck.svelte';

	let { entries }: { entries: AuditEntry[] } = $props();
</script>

<div class="scroll">
	<table class="table">
		<thead><tr><th>Event</th><th>Subject</th><th>When</th><th>Digest</th><th>Anchored</th><th>Integrity</th></tr></thead>
		<tbody>
			{#each entries as e (e.id)}
				<tr>
					<td class="mono">{e.kind}</td>
					<td class="muted">{e.subjectType} · <span class="mono">{shortHash(e.subjectId, 4)}</span></td>
					<td class="muted">{formatDateTime(e.occurredAt)}</td>
					<td class="mono muted" title={e.payloadDigest}>{shortHash(e.payloadDigest)}</td>
					<td>
						{#if e.anchored}<Badge tone="teal">Anchored</Badge>{:else}<Badge tone="stone">Next batch</Badge>{/if}
					</td>
					<td>{#if e.anchored}<ProofCheck id={e.id} />{:else}<span class="muted">—</span>{/if}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.scroll { overflow-x: auto; }
	table { min-width: 720px; }
</style>
