<script lang="ts">
	import { forgotPassword } from '#lib/features/auth/api.ts';
	import AuthLayout from '#lib/features/auth/components/AuthLayout.svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const status = resource(() => session.refresh());
	let email = $state('');
	let sent = $state(false);
	const send = action(() => forgotPassword(email));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (await send.run()) sent = true;
	}
</script>

<svelte:head><title>Forgot password · Klio</title></svelte:head>

<AuthLayout title="Forgot your password?" onsubmit={submit}>
	{#if sent}
		<Notice tone="teal">If an account uses this address, a reset link is on its way. It works once, for 30 minutes.</Notice>
	{:else if status.data && !session.passwordResetEnabled}
		<Notice tone="linen">This server cannot send e-mails. Ask your administrator to set up e-mail sending, or to help you back into your account.</Notice>
	{:else}
		<TextField label="E-mail" type="email" autocomplete="email" required bind:value={email} />
		{#if send.error}<Notice>{send.error.message}</Notice>{/if}
		<Button type="submit" size="lg" loading={send.pending}>Send reset link</Button>
	{/if}
	{#snippet footer()}<span><a href="/login">Back to sign in</a></span>{/snippet}
</AuthLayout>
