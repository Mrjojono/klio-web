<script lang="ts">
	import '#lib/styles/base.css';
	import type { LayoutProps } from './$types.ts';

	let { children }: LayoutProps = $props();
</script>

<svelte:head><title>Klio</title></svelte:head>

{@render children()}
