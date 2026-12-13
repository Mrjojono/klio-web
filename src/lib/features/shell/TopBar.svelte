<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Logo from '#lib/ui/Logo.svelte';
</script>

<!-- Barre des écrans « focus » (création rapide) : pas de barre latérale. -->
<header>
	<a class="brand" href="/"><Logo size={36} /></a>
	<div class="end">
		<Button variant="secondary" href="/dashboard">Open console</Button>
		{#if session.required}
			<button class="out" title="Sign out" aria-label="Sign out" onclick={() => session.logout()}><Icon name="out" /></button>
		{/if}
	</div>
</header>

<style>
	header { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 80px; padding: 0 40px; flex: none; }
	.brand { color: var(--ink); text-decoration: none; }
	.end { display: flex; align-items: center; gap: 8px; }
	.out {
		display: grid; place-items: center; width: 40px; height: 40px;
		border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--muted); cursor: pointer;
	}
	.out:hover { background: var(--hover); color: var(--ink); }
	@media (max-width: 640px) { header { padding: 0 16px; height: 64px; } }
</style>
