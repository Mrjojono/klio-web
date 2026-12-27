<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import AuthLayout from '#lib/features/auth/components/AuthLayout.svelte';
	import SetupForm from '#lib/features/auth/components/SetupForm.svelte';
	import { nextPath } from '#lib/features/auth/next.ts';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	// Statut du serveur : premier compte à créer ? inscription ouverte ?
	const status = resource(() => session.refresh());
	let useKey = $state(false);
	let email = $state('');
	let password = $state('');
	let apiKey = $state('');
	const login = action(() => (useKey ? session.loginWithKey(apiKey) : session.loginWithPassword(email, password)));

	const done = () => goto(nextPath(page.url));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await login.run();
		if (session.status === 'authenticated') await done();
	}

	$effect(() => {
		// Mode ouvert ou session déjà valide : rien à demander.
		// En mode ouvert sans aucun compte, on reste : c'est ici qu'on crée le premier.
		if (status.data === 'authenticated' && !session.setupRequired) done();
	});
</script>

<svelte:head><title>Sign in · Klio</title></svelte:head>

{#if session.setupRequired}
	<SetupForm ondone={done} />
{:else}
	<AuthLayout title="Sign in to Klio" intro={useKey ? 'Use the admin API key of this server. It is exchanged for a session cookie and never stored in the browser.' : undefined} onsubmit={submit}>
		{#if useKey}
			<TextField label="Admin API key" type="password" autocomplete="off" required bind:value={apiKey} />
		{:else}
			<TextField label="E-mail" type="email" autocomplete="email" required bind:value={email} />
			<TextField label="Password" type="password" autocomplete="current-password" required bind:value={password} />
		{/if}
		{#if login.error}
			<Notice>{login.error.status === 401 ? (useKey ? 'This key is not valid.' : 'Wrong e-mail or password.') : login.error.message}</Notice>
		{/if}
		<Button type="submit" size="lg" loading={login.pending}>Sign in</Button>
		{#snippet footer()}
			{#if !useKey}<span><a href="/forgot">Forgot your password?</a></span>{/if}
			{#if session.signupEnabled}<span>New here? <a href="/signup">Create an account</a></span>{/if}
			<span><button type="button" class="link" onclick={() => (useKey = !useKey)}>{useKey ? 'Sign in with e-mail' : 'Use the admin API key'}</button></span>
		{/snippet}
	</AuthLayout>
{/if}

<style>
	.link { padding: 0; border: 0; background: none; font: inherit; text-decoration: underline; cursor: pointer; }
</style>
