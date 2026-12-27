<script lang="ts">
	import Sidebar from '#lib/features/shell/Sidebar.svelte';
	import type { LayoutProps } from './$types.ts';

	let { children }: LayoutProps = $props();
</script>

<a class="skip" href="#content">Skip to content</a>

<div class="shell">
	<Sidebar />
	<main id="content" tabindex="-1">{@render children()}</main>
</div>

<style>
	.skip { position: absolute; left: -999px; top: 8px; z-index: 20; padding: 8px 12px; background: var(--ink); color: #fff; border-radius: var(--radius-sm); }
	.skip:focus { left: 8px; }
	main:focus { outline: none; }
	.shell { display: flex; flex-wrap: wrap; min-height: 100vh; }
	main {
		flex: 999 1 560px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding: 32px 40px 48px;
	}
	/* Impression (rapport de preuves) : le contenu seul, sans la navigation. */
	@media print {
		.shell { display: block; }
		.shell > :global(:not(main)) { display: none; }
		main { padding: 0; }
	}
	@media (max-width: 640px) { main { padding: 20px 16px 32px; } }
</style>
