<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { getSecurityPolicy } from '#lib/features/security/api.ts';
	import PolicyForm from '#lib/features/security/components/PolicyForm.svelte';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const policy = resource(getSecurityPolicy);
</script>

<PageHeader
	title="Protection policy"
	subtitle="How Klio checks destinations when someone clicks a link in {session.workspace?.name ?? 'this workspace'}."
/>

{#if policy.error}<Notice>{policy.error.message}</Notice>{/if}
{#if policy.data}
	<PolicyForm policy={policy.data} editable={atLeast(session.role, 'ADMIN')} onsaved={(p) => policy.set(p)} />
{/if}
