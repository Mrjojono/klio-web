<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import InvitationsCard from '#lib/features/workspace/components/InvitationsCard.svelte';
	import MembersCard from '#lib/features/workspace/components/MembersCard.svelte';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
</script>

<PageHeader title="Members" subtitle="Who can open {session.workspace?.name ?? 'this workspace'}, and what they can do." />

<div class="stack">
	<MembersCard />
	{#if atLeast(session.role, 'ADMIN')}<InvitationsCard />{/if}
</div>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
</style>
