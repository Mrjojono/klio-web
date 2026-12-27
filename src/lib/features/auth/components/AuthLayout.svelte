<script lang="ts">
	import type { Snippet } from 'svelte';
	import Logo from '#lib/ui/Logo.svelte';

	/** Écran centré des pages sans session : connexion, inscription, invitation. */
	let { title, intro, onsubmit, children, footer }: {
		title: string;
		intro?: string;
		onsubmit: (event: SubmitEvent) => void;
		children: Snippet;
		footer?: Snippet;
	} = $props();
</script>

<main class="page">
	<form {onsubmit}>
		<Logo size={40} />
		<h1>{title}</h1>
		{#if intro}<p class="muted">{intro}</p>{/if}
		{@render children()}
		{#if footer}<div class="footer muted">{@render footer()}</div>{/if}
	</form>
</main>

<style>
	.page { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
	form { width: min(400px, 100%); display: flex; flex-direction: column; gap: 16px; }
	h1 { margin: 8px 0 0; font-family: var(--font-serif); font-weight: 400; font-size: 32px; }
	p { margin: 0; }
	.footer { display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
	.footer :global(a), .footer :global(button) { color: var(--ink); }
</style>
