<script lang="ts">
	import PasswordForm from '#lib/features/auth/components/PasswordForm.svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import WorkspaceForms from '#lib/features/workspace/components/WorkspaceForms.svelte';
	import { ROLES } from '#lib/features/workspace/roles.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';

	const subtitle = $derived(
		session.user
			? `${session.user.email}${session.role ? ` · ${ROLES[session.role].label} of ${session.workspace?.name}` : ''}${session.superAdmin ? ' · platform administrator' : ''}`
			: 'Signed in with the admin API key.'
	);
</script>

<PageHeader title="Settings" {subtitle} />

<div class="stack">
	<WorkspaceForms />
	{#if session.user}<PasswordForm />{/if}
</div>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
</style>
