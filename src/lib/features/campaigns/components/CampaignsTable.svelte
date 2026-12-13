<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatDate } from '#lib/utils/format.ts';
	import { CAMPAIGN_STATUS } from '../status.ts';
	import type { Campaign } from '../types.ts';

	let { campaigns }: { campaigns: Campaign[] } = $props();
</script>

<table class="table">
	<thead><tr><th>Name</th><th>Subject</th><th>Status</th><th>Results</th><th>Created</th></tr></thead>
	<tbody>
		{#each campaigns as c (c.id)}
			<tr>
				<td><a href="/campaigns/{c.id}">{c.name}</a></td>
				<td class="muted ellipsis">{c.subject}</td>
				<td><Badge tone={CAMPAIGN_STATUS[c.status].tone}>{CAMPAIGN_STATUS[c.status].label}</Badge></td>
				<td class="muted">{c.anonymized ? 'Aggregated' : 'Individual'}</td>
				<td class="muted">{formatDate(c.createdAt)}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	a { color: var(--ink); font-weight: 500; }
</style>
