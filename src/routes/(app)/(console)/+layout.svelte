<script lang="ts">
	import Sidebar from '#lib/features/shell/Sidebar.svelte';
	import type { LayoutProps } from './$types.ts';

	let { children }: LayoutProps = $props();
</script>

<div class="shell">
	<Sidebar />
	<main>{@render children()}</main>
</div>

<style>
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
