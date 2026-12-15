<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import ApiKeysCard from '#lib/features/workspace/components/ApiKeysCard.svelte';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
</script>

<PageHeader title="API keys" subtitle="Keys for scripts, mail gateways and integrations. Each acts in this workspace only, with the role you give it." />

{#if atLeast(session.role, 'ADMIN')}
	<div class="stack"><ApiKeysCard /></div>
{:else}
	<Notice tone="linen">Only admins and owners manage API keys.</Notice>
{/if}

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
</style>
