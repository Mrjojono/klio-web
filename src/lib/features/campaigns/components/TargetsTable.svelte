<script lang="ts">
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import { formatDateTime } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { listTargets } from '../api.ts';

	let { campaignId }: { campaignId: string } = $props();
	const targets = paged((cursor) => listTargets(campaignId, cursor));
</script>

{#if targets.error}
	<p class="muted pad">{targets.error.message}</p>
{:else if targets.items.length}
	<table class="table">
		<thead><tr><th>E-mail</th><th>Department</th><th>Sent</th><th>Opened</th><th>Clicked</th><th>Reported</th></tr></thead>
		<tbody>
			{#each targets.items as t (t.id)}
				<tr>
					<td class="mono">{t.email}</td>
					<td>{t.department ?? '—'}</td>
					<td class="muted" title={t.sendError ?? ''}>{t.sendError ? 'Failed' : formatDateTime(t.sentAt)}</td>
					<td class="muted">{formatDateTime(t.openedAt)}</td>
					<td class="muted">{formatDateTime(t.clickedAt)}</td>
					<td class="muted">{formatDateTime(t.reportedAt)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else if !targets.loading}
	<p class="muted pad">No recipients yet.</p>
{/if}
<LoadMore hasMore={targets.hasMore} loading={targets.loading} onmore={targets.more} />

<style>
	.pad { margin: 0; padding: 20px; font-size: 14px; }
</style>
