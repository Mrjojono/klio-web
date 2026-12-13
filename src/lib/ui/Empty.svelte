<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<div class="empty">
	<p class="title">{title}</p>
	{@render children?.()}
</div>

<style>
	.empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px 16px; color: var(--muted); text-align: center; }
	.title { margin: 0; color: var(--ink); font-weight: 500; }
</style>
