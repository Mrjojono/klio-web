<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Select from '#lib/ui/Select.svelte';

	/** Choix du workspace (barre latérale). Masqué s'il n'y en a qu'un. */
	const options = $derived(session.workspaces.map((w) => ({ value: w.id, label: w.name })));
	let value = $derived(session.workspace?.id ?? '');
</script>

{#if session.workspaces.length > 1}
	<Select aria-label="Workspace" full {options} bind:value onchange={(id) => id !== session.workspace?.id && session.switchTo(id)} />
{:else if session.workspace}
	<p class="single">{session.workspace.name}</p>
{/if}

<style>
	.single { margin: 0; padding: 0 10px; font-size: 13px; font-weight: 500; color: var(--ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
