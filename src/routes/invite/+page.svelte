<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { acceptInvitation } from '#lib/features/auth/api.ts';
	import AuthLayout from '#lib/features/auth/components/AuthLayout.svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';

	const token = page.url.searchParams.get('token') ?? '';
	let hasAccount = $state(false);
	let name = $state('');
	let password = $state('');
	const accept = action(async () =>
		session.opened(await acceptInvitation({ token, password, name: hasAccount ? undefined : name }))
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await accept.run();
		if (session.status === 'authenticated') await goto('/dashboard');
	}
</script>

<AuthLayout
	title="Join a workspace"
	intro={hasAccount ? 'Enter the password of the account that received the invitation.' : 'Choose your name and a password to create your account.'}
	onsubmit={submit}
>
	{#if !token}
		<Notice>This invitation link is incomplete. Ask for a new one.</Notice>
	{:else}
		{#if !hasAccount}<TextField label="Your name" autocomplete="name" required bind:value={name} />{/if}
		<TextField
			label="Password"
			type="password"
			autocomplete={hasAccount ? 'current-password' : 'new-password'}
			minlength={hasAccount ? undefined : 10}
			hint={hasAccount ? undefined : 'At least 10 characters, not a common word with digits added.'}
			required
			bind:value={password}
		/>
		{#if accept.error}
			<Notice>{accept.error.code === 'INVITATION_NOT_FOUND' ? 'This invitation has expired or was already used.' : accept.error.message}</Notice>
		{/if}
		<Button type="submit" size="lg" loading={accept.pending}>Join</Button>
	{/if}
	{#snippet footer()}
		<span><button type="button" class="link" onclick={() => (hasAccount = !hasAccount)}>{hasAccount ? 'I am new to Klio' : 'I already have an account'}</button></span>
	{/snippet}
</AuthLayout>

<style>
	.link { padding: 0; border: 0; background: none; font: inherit; text-decoration: underline; cursor: pointer; }
</style>
