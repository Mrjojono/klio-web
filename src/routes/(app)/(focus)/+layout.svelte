<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Landing from '#lib/features/landing/components/Landing.svelte';
	import TopBar from '#lib/features/shell/TopBar.svelte';
	import type { LayoutProps } from './$types.ts';

	let { children }: LayoutProps = $props();
</script>

{#if session.status === 'authenticated'}
<div class="focus">
	<TopBar />
	<main>{@render children()}</main>
	<footer>
		<a href="/docs" target="_blank" rel="noopener">Documentation</a>
		<a href="/dashboard">Dashboard</a>
	</footer>
</div>
{:else}
	<Landing />
{/if}

<style>
	.focus { display: flex; flex-direction: column; min-height: 100vh; }
	main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px 24px 40px; }
	footer { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 32px; padding: 24px 40px 32px; font-size: 14px; }
	footer a { color: var(--muted); text-decoration: none; }
	footer a:hover { color: var(--ink); text-decoration: underline; }
</style>
