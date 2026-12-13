<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Logo from '#lib/ui/Logo.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';

	let apiKey = $state('');
	const login = action((key: string) => session.login(key));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await login.run(apiKey);
		if (session.status === 'authenticated') {
			const next = page.url.searchParams.get('next');
			await goto(next?.startsWith('/') && !next.startsWith('//') ? next : '/');
		}
	}
</script>

<div class="page">
	<form onsubmit={submit}>
		<Logo size={40} />
		<h1>Sign in to Klio</h1>
		<p class="muted">Use the admin API key of this Klio server. It is exchanged for a session cookie and never stored in the browser.</p>
		<TextField label="Admin API key" type="password" autocomplete="current-password" required bind:value={apiKey} />
		{#if login.error}
			<Notice>{login.error.status === 401 ? 'This key is not valid.' : login.error.message}</Notice>
		{/if}
		<Button type="submit" size="lg" loading={login.pending}>Sign in</Button>
	</form>
</div>

<style>
	.page { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
	form { width: min(400px, 100%); display: flex; flex-direction: column; gap: 16px; }
	h1 { margin: 8px 0 0; font-family: var(--font-serif); font-weight: 400; font-size: 32px; }
	p { margin: 0; }
</style>
