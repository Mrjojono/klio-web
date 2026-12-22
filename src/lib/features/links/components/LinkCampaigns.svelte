<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { changeCampaignLinks, listMarketingCampaigns } from '#lib/features/marketing/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { linkCampaigns } from '../groups.ts';

	/** Campagnes marketing d'un lien : un lien peut en avoir plusieurs. */
	let { code }: { code: string } = $props();
	const mine = resource(() => linkCampaigns(code));
	const all = resource(() => listMarketingCampaigns({ limit: 100 }));
	let pick = $state('');
	const options = $derived([
		{ value: '', label: 'Add to a campaign…' },
		...(all.data?.items ?? []).filter((c) => !mine.data?.some((m) => m.id === c.id)).map((c) => ({ value: c.id, label: c.name }))
	]);

	const add = action(async () => {
		await changeCampaignLinks(pick, { add: [code] });
		pick = '';
		mine.reload();
	});
	const remove = action(async (id: string) => {
		await changeCampaignLinks(id, { remove: [code] });
		mine.reload();
	});
</script>

{#if mine.data?.length}
	<ul>
		{#each mine.data as c (c.id)}
			<li>
				<a href="/marketing/{c.id}">{c.name}</a>
				{#if session.canEdit}<Button variant="ghost" size="sm" onclick={() => remove.run(c.id)}>Remove</Button>{/if}
			</li>
		{/each}
	</ul>
{:else if mine.data}
	<p class="muted">Not in any campaign.</p>
{/if}
{#if !session.canEdit}
	<!-- Lecture seule : la liste suffit. -->
{:else if options.length > 1}
	<div class="add">
		<Select aria-label="Campaign" options={options} bind:value={pick} />
		<Button variant="secondary" size="sm" disabled={!pick} loading={add.pending} onclick={() => add.run()}>Add</Button>
	</div>
{:else if all.data && !all.data.items.length}
	<p class="muted"><a href="/marketing">Create a campaign</a> to compare groups of links.</p>
{/if}
{#if add.error}<Notice>{add.error.message}</Notice>{/if}
{#if remove.error}<Notice>{remove.error.message}</Notice>{/if}

<style>
	ul { list-style: none; margin: 0 0 12px; padding: 0; display: flex; flex-direction: column; gap: 4px; }
	li { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
	a { color: var(--ink); }
	.add { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
	p { margin: 0 0 12px; font-size: 13px; }
</style>
