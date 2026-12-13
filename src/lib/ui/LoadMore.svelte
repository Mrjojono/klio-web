<script lang="ts">
	import Button from './Button.svelte';

	let { hasMore, loading, onmore }: { hasMore: boolean; loading: boolean; onmore: () => void } = $props();
</script>

{#if hasMore}
	<footer><Button variant="secondary" {loading} onclick={onmore}>Load more</Button></footer>
{/if}

<style>
	footer { display: flex; justify-content: center; padding: 14px 16px; border-top: 1px solid var(--border); }
</style>
