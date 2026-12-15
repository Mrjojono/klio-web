<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { listApiKeys, revokeApiKey } from '../api.ts';
	import type { ApiKey } from '../types.ts';
	import ApiKeyForm from './ApiKeyForm.svelte';
	import ApiKeysTable from './ApiKeysTable.svelte';

	const keys = resource(listApiKeys);
	const revoke = action(async (k: ApiKey) => {
		if (!confirm(`Revoke "${k.name}"? Anything using it stops working at once.`)) return;
		await revokeApiKey(k.id);
		await keys.reload();
	});
</script>

<Card title="New key">
	<ApiKeyForm oncreated={() => keys.reload()} />
</Card>

{#if keys.error ?? revoke.error}<Notice>{(keys.error ?? revoke.error)?.message}</Notice>{/if}
<Card title="Keys" padded={false}>
	{#if keys.data?.items.length}
		<ApiKeysTable keys={keys.data.items} onrevoke={revoke.run} />
	{:else if keys.data}
		<Empty title="No API key yet">Scripts and integrations use a key instead of a password.</Empty>
	{/if}
</Card>
