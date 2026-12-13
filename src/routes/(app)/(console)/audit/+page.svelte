<script lang="ts">
	import { listAudit } from '#lib/features/audit/api.ts';
	import AuditTable from '#lib/features/audit/components/AuditTable.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const entries = paged((cursor) => listAudit({ cursor }));
</script>

<PageHeader title="Audit log" subtitle="Security decisions, hashed into the same Merkle tree as clicks. Only the root goes on-chain." />

{#if entries.error}<Notice>{entries.error.message}</Notice>{/if}

{#if !entries.error || entries.items.length}
<Card padded={false}>
	{#if entries.items.length}
		<AuditTable entries={entries.items} />
	{:else if !entries.loading && !entries.error}
		<Empty title="The audit log is empty" />
	{/if}
	<LoadMore hasMore={entries.hasMore} loading={entries.loading} onmore={entries.more} />
</Card>
{/if}
