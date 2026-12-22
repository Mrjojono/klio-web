<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { goto } from '$app/navigation';
	import { createMarketingCampaign, listMarketingCampaigns } from '#lib/features/marketing/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { debounced } from '#lib/utils/debounced.svelte.ts';
	import { formatDate, formatInt } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	const MAX_COMPARED = 5;
	let search = $state('');
	const q = debounced(() => search.trim());
	const campaigns = paged((cursor) => listMarketingCampaigns({ q: q.current || undefined, cursor }));

	let name = $state('');
	const create = action(async () => {
		const c = await createMarketingCampaign({ name });
		await goto(`/marketing/${c.id}`);
	});

	let selected = $state<string[]>([]);
	function toggle(id: string, on: boolean) {
		selected = on ? [...selected, id].slice(-MAX_COMPARED) : selected.filter((x) => x !== id);
	}

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (name.trim()) create.run();
	}
	const period = (c: { startsAt: string | null; endsAt: string | null }) =>
		c.startsAt || c.endsAt ? `${formatDate(c.startsAt)} → ${c.endsAt ? formatDate(c.endsAt) : 'ongoing'}` : 'No dates';
</script>

<PageHeader title="Marketing campaigns" subtitle="Group links (a newsletter, a launch, an ad set) to follow and compare their results.">
	{#snippet actions()}
		<Button variant="secondary" href="/marketing/compare?ids={selected.join(',')}" disabled={selected.length < 2}>
			Compare {selected.length >= 2 ? selected.length : ''}
		</Button>
	{/snippet}
</PageHeader>

{#if session.canEdit}
<Card>
	<form class="new" onsubmit={submit}>
		<TextField label="New campaign" placeholder="e.g. Black Friday newsletter" maxlength={100} bind:value={name} />
		<Button type="submit" loading={create.pending} disabled={!name.trim()}><Icon name="plus" size={16} /> Create</Button>
	</form>
	{#if create.error}<Notice>{create.error.message}</Notice>{/if}
</Card>
{/if}

<div class="filters">
	<TextField label="Search campaigns" hideLabel type="search" placeholder="Search campaigns" bind:value={search}>
		{#snippet start()}<Icon name="search" size={16} />{/snippet}
	</TextField>
	<span class="muted">Tick 2 to {MAX_COMPARED} campaigns to compare them.</span>
</div>

{#if campaigns.error}<Notice title="Could not load campaigns">{campaigns.error.message}</Notice>{/if}
<Card padded={false}>
	{#if campaigns.items.length}
		<table class="table">
			<thead><tr><th class="pick"></th><th>Campaign</th><th>Period</th><th class="num">Links</th><th>Created</th></tr></thead>
			<tbody>
				{#each campaigns.items as c (c.id)}
					<tr>
						<td class="pick"><Checkbox label="Compare {c.name}" checked={selected.includes(c.id)} onchange={(on) => toggle(c.id, on)} /></td>
						<td><a href="/marketing/{c.id}">{c.name}</a>{#if c.description}<div class="muted desc">{c.description}</div>{/if}</td>
						<td class="muted">{period(c)}</td>
						<td class="num">{formatInt(c.linkCount ?? 0)}</td>
						<td class="muted">{formatDate(c.createdAt)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else if !campaigns.loading}
		<Empty title={q.current ? 'No campaign matches' : 'No campaigns yet'}>{session.canEdit ? 'Create one above, then add links to it.' : 'Members of this workspace can create them.'}</Empty>
	{/if}
	<LoadMore hasMore={campaigns.hasMore} loading={campaigns.loading} onmore={campaigns.more} />
</Card>

<style>
	.new { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
	.new > :global(:first-child) { flex: 1 1 260px; }
	.filters { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 13px; }
	.filters > :global(:first-child) { flex: 0 1 320px; }
	.pick { width: 36px; }
	.pick :global(label span) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
	.desc { font-size: 12px; }
	a { color: var(--ink); }
</style>
