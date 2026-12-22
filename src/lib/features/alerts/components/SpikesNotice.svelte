<script lang="ts">
	import Notice from '#lib/ui/Notice.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { listClickSpikes } from '../api.ts';

	/** Rappel sur le tableau de bord tant qu'un pic n'est pas revu. Muet si l'API ne répond pas. */
	const spikes = resource(() => listClickSpikes({ status: 'open', limit: 1 }));
	const first = $derived(spikes.data?.items[0]);
</script>

{#if first}
	<Notice tone="linen" title="Unusual clicks on /{first.link.code}">
		<span>{first.peakClicks} clicks in 10 minutes. <a href="/alerts">Review click alerts</a></span>
	</Notice>
{/if}
