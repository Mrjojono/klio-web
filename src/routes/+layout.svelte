<script lang="ts">
	import '#lib/styles/app.css';
	import type { LayoutProps } from './$types.ts';

	let { children }: LayoutProps = $props();
</script>

<svelte:head><title>Klio</title></svelte:head>

{@render children()}
