<script lang="ts">
	import type { Snippet } from 'svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';

	/** Écran de création ouvert par son adresse : un VIEWER y trouve une explication, pas un formulaire refusé. */
	let { children }: { children: Snippet } = $props();
</script>

{#if session.canEdit}
	{@render children()}
{:else}
	<Notice tone="stone" title="Read-only access">
		You are a viewer in {session.workspace?.name ?? 'this workspace'}. Ask an administrator for the Member role to use this page.
	</Notice>
	<div><Button variant="secondary" href="/links">See the links</Button></div>
{/if}
