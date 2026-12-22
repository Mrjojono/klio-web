<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { getDetectionRules } from '#lib/features/security/api.ts';
	import PlatformRulesForm from '#lib/features/security/components/PlatformRulesForm.svelte';
	import WorkspaceRulesForm from '#lib/features/security/components/WorkspaceRulesForm.svelte';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const rules = resource(getDetectionRules);
</script>

<PageHeader
	title="Detection rules"
	subtitle="Brands, words and weights Klio uses to spot phishing in {session.workspace?.name ?? 'this workspace'}."
/>

{#if rules.error}<Notice>{rules.error.message}</Notice>{/if}
{#if rules.data}
	<div class="stack">
		<WorkspaceRulesForm rules={rules.data} editable={atLeast(session.role, 'ADMIN')} onsaved={(r) => rules.set(r)} />
		<PlatformRulesForm rules={rules.data} onsaved={(r) => rules.set(r)} />
	</div>
{/if}

<style>
	.stack { display: flex; flex-direction: column; gap: 24px; }
</style>
