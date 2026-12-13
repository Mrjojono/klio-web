<script lang="ts">
	import { getSecuritySummary, listSecurityEvents } from '#lib/features/security/api.ts';
	import EventsTable from '#lib/features/security/components/EventsTable.svelte';
	import type { SecurityAction } from '#lib/features/security/types.ts';
	import { ACTION } from '#lib/features/security/verdict.ts';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	let action = $state<SecurityAction | ''>('');
	const summary = resource(() => getSecuritySummary(7));
	const events = paged((cursor) => listSecurityEvents({ action: action || undefined, cursor }));
	const actions = Object.keys(ACTION) as SecurityAction[];
</script>

<PageHeader title="Click decisions" subtitle="Every time Klio warned about or blocked a destination at click time." />

{#if summary.data}
	<div class="tiles">
		{#each actions as a (a)}
			<button class="tile" class:on={action === a} onclick={() => (action = action === a ? '' : a)}>
				<span class="muted">{ACTION[a].label} · 7 days</span>
				<strong>{formatInt(summary.data.byAction[a] ?? 0)}</strong>
			</button>
		{/each}
	</div>
{/if}

{#if events.error}<Notice>{events.error.message}</Notice>{/if}

{#if !events.error || events.items.length}
<Card padded={false}>
	{#if events.items.length}
		<EventsTable events={events.items} />
	{:else if !events.loading && !events.error}
		<Empty title="No decisions recorded yet" />
	{/if}
	<LoadMore hasMore={events.hasMore} loading={events.loading} onmore={events.more} />
</Card>
{/if}

<style>
	.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
	.tile {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 16px;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		text-align: left;
		cursor: pointer;
	}
	.tile.on { border-color: var(--teal); box-shadow: var(--focus); }
	.tile span { font-size: 13px; }
	.tile strong { font-size: 28px; font-weight: 600; }
</style>
