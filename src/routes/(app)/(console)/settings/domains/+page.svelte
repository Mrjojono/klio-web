<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { listDomains } from '#lib/features/domains/api.ts';
	import AddDomainForm from '#lib/features/domains/components/AddDomainForm.svelte';
	import DomainCard from '#lib/features/domains/components/DomainCard.svelte';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const domains = resource(listDomains);
	const editable = $derived(atLeast(session.role, 'ADMIN'));
</script>

<PageHeader title="Domains" subtitle="Serve short links on your own domain, such as go.example.com/offer." />

<div class="stack">
	{#if editable}
		<Card title="Add a domain"><AddDomainForm onadded={() => domains.reload()} /></Card>
	{:else}
		<Notice tone="linen">Only admins and owners add domains.</Notice>
	{/if}

	{#if domains.error}<Notice>{domains.error.message}</Notice>{/if}
	{#if domains.data?.items.length}
		{#each domains.data.items as d (d.id)}
			<DomainCard domain={d} {editable} onchange={() => domains.reload()} onremoved={() => domains.reload()} />
		{/each}
	{:else if domains.data}
		<Card><Empty title="No custom domain yet">Links use Klio's own address until you add one.</Empty></Card>
	{/if}
</div>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
</style>
