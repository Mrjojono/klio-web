<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, subtitle, actions }: { title: string; subtitle?: string; actions?: Snippet } = $props();
</script>

<svelte:head><title>{title} · Klio</title></svelte:head>

<header>
	<div>
		<h1>{title}</h1>
		{#if subtitle}<p>{subtitle}</p>{/if}
	</div>
	{#if actions}<div class="actions">{@render actions()}</div>{/if}
</header>

<style>
	header { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
	h1 {
		margin: 0;
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: 44px;
		line-height: 1.05;
		letter-spacing: -0.01em;
	}
	p { margin: 8px 0 0; font-size: 16px; color: var(--muted); }
	.actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
</style>
