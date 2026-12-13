<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import { formatDateTime, formatMoney } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { listConversions } from '../api.ts';

	let { code }: { code: string } = $props();
	const conversions = paged((cursor) => listConversions(code, cursor));
</script>

{#if conversions.items.length}
	<table class="table">
		<thead><tr><th>Type</th><th>Name</th><th class="num">Amount</th><th>When</th></tr></thead>
		<tbody>
			{#each conversions.items as c (c.id)}
				<tr>
					<td><Badge tone={c.type === 'SALE' ? 'teal' : 'linen'}>{c.type.toLowerCase()}</Badge></td>
					<td>{c.name ?? '—'}</td>
					<td class="num">{c.amount != null ? formatMoney(c.amount, c.currency) : '—'}</td>
					<td class="muted">{formatDateTime(c.createdAt)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else if !conversions.loading}
	<p class="muted pad">
		No conversions yet. Send them with <span class="mono">POST /api/track/conversion</span> and the
		<span class="mono">klio_id</span> received on your page.
	</p>
{/if}
<LoadMore hasMore={conversions.hasMore} loading={conversions.loading} onmore={conversions.more} />

<style>
	.pad { margin: 0; padding: 20px; font-size: 14px; }
</style>
