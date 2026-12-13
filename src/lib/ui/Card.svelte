<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, actions, children, padded = true }: {
		title?: string;
		actions?: Snippet;
		children: Snippet;
		padded?: boolean;
	} = $props();
</script>

<section class="card">
	{#if title || actions}
		<header>
			{#if title}<h2>{title}</h2>{/if}
			{@render actions?.()}
		</header>
	{/if}
	<div class:padded>{@render children()}</div>
</section>

<style>
	.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 52px;
		padding: 0 16px;
		border-bottom: 1px solid var(--border);
	}
	h2 { margin: 0; font-size: 14px; font-weight: 600; }
	.padded { padding: 16px; }
</style>
