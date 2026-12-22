<script lang="ts">
	import { getClickAlerts, listClickSpikes, reviewClickSpike } from '#lib/features/alerts/api.ts';
	import AlertSettingsForm from '#lib/features/alerts/components/AlertSettingsForm.svelte';
	import SpikesTable from '#lib/features/alerts/components/SpikesTable.svelte';
	import type { ClickSpike } from '#lib/features/alerts/types.ts';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	let status = $state('open');
	const STATUSES = [
		{ value: 'open', label: 'To review' },
		{ value: 'reviewed', label: 'Reviewed' },
		{ value: '', label: 'All' }
	];
	const spikes = paged((cursor) => listClickSpikes({ cursor, ...(status ? { status: status as 'open' | 'reviewed' } : {}) }));
	const settings = resource(getClickAlerts);

	let busy = $state<string | null>(null);
	const review = action(async (s: ClickSpike) => {
		busy = s.id;
		try {
			await reviewClickSpike(s.id);
			await spikes.reload();
		} finally {
			busy = null;
		}
	});
	const error = $derived(spikes.error ?? review.error ?? settings.error);
</script>

<PageHeader title="Click alerts" subtitle="Links that suddenly get far more clicks than usual. It can be a success or robots: Klio blocks nothing." />

<div><Select aria-label="Status" bind:value={status} options={STATUSES} /></div>

{#if error}<Notice>{error.message}</Notice>{/if}

<Card title="Unusual activity" padded={false}>
	{#if spikes.items.length}
		<SpikesTable spikes={spikes.items} {busy} onreview={session.canEdit ? (s) => review.run(s) : undefined} />
	{:else if !spikes.loading && !spikes.error}
		<Empty title={status === 'open' ? 'Nothing to review' : 'No unusual activity'}>Klio checks every link every two minutes.</Empty>
	{/if}
	<LoadMore hasMore={spikes.hasMore} loading={spikes.loading} onmore={spikes.more} />
</Card>

{#if settings.data}
	<Card title="When to alert"><AlertSettingsForm settings={settings.data} editable={atLeast(session.role, 'ADMIN')} onsaved={(s) => settings.set(s)} /></Card>
{/if}
