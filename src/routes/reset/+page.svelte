<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resetPassword } from '#lib/features/auth/api.ts';
	import AuthLayout from '#lib/features/auth/components/AuthLayout.svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';

	const token = page.url.searchParams.get('token') ?? '';
	let password = $state('');
	const reset = action(async () => session.opened(await resetPassword(token, password)));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await reset.run();
		if (!reset.error) await goto('/dashboard');
	}
</script>

<svelte:head><title>New password · Klio</title></svelte:head>

<AuthLayout title="Choose a new password" onsubmit={submit}>
	{#if !token}
		<Notice>This reset link is incomplete. Ask for a new one.</Notice>
	{:else}
		<TextField label="New password" type="password" autocomplete="new-password" minlength={10} hint="At least 10 characters, not a common word with digits added. Your other sessions will be signed out." required bind:value={password} />
		{#if reset.error}
			<Notice>{reset.error.status === 404 ? 'This link has expired or was already used.' : reset.error.message}</Notice>
		{/if}
		<Button type="submit" size="lg" loading={reset.pending}>Save password</Button>
	{/if}
	{#snippet footer()}<span><a href="/forgot">Ask for a new link</a></span>{/snippet}
</AuthLayout>
