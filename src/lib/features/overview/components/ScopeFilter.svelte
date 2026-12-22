<script lang="ts">
	import { listFolders } from '#lib/features/links/groups.ts';
	import { listMarketingCampaigns } from '#lib/features/marketing/api.ts';
	import Select from '#lib/ui/Select.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	/** Restreint les statistiques aux liens d'un dossier ou d'une campagne marketing. */
	let { folderId = $bindable(''), campaignId = $bindable('') }: { folderId?: string; campaignId?: string } = $props();

	const folders = resource(listFolders);
	const campaigns = resource(() => listMarketingCampaigns({ limit: 100 }));
	const folderOptions = $derived([{ value: '', label: 'All folders' }, ...(folders.data ?? []).map((f) => ({ value: f.id, label: f.name }))]);
	const campaignOptions = $derived([
		{ value: '', label: 'All campaigns' },
		...(campaigns.data?.items ?? []).map((c) => ({ value: c.id, label: c.name }))
	]);
</script>

{#if (folders.data?.length ?? 0) > 0}
	<Select aria-label="Folder" bind:value={folderId} options={folderOptions} />
{/if}
{#if (campaigns.data?.items.length ?? 0) > 0}
	<Select aria-label="Marketing campaign" bind:value={campaignId} options={campaignOptions} />
{/if}
