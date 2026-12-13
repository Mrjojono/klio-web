<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/ui/Button.svelte';
	import Logo from '#lib/ui/Logo.svelte';

	const unreachable = $derived(page.status === 503);
	const title = $derived(
		unreachable ? 'Klio is not responding' : page.status === 404 ? 'Page not found' : 'Something went wrong'
	);
</script>

<div class="page">
	<div class="box">
		<Logo size={40} />
		<h1>{title}</h1>
		<p class="muted">{page.error?.message}</p>
		{#if unreachable && import.meta.env.DEV}
			<p class="muted">Start the backend in the <span class="mono">klio</span> folder: <span class="mono">bun run dev</span></p>
		{/if}
		<div class="actions">
			<Button onclick={() => location.reload()}>Try again</Button>
			{#if page.status === 404}<Button variant="ghost" href="/">Home</Button>{/if}
		</div>
	</div>
</div>

<style>
	.page { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
	.box { width: min(440px, 100%); display: flex; flex-direction: column; gap: 12px; }
	h1 { margin: 8px 0 0; font-family: var(--font-serif); font-weight: 400; font-size: 32px; }
	p { margin: 0; }
	.actions { display: flex; gap: 8px; margin-top: 8px; }
</style>
