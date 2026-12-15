<script lang="ts">
	import { goto } from '$app/navigation';
	import { signup } from '#lib/features/auth/api.ts';
	import AuthLayout from '#lib/features/auth/components/AuthLayout.svelte';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let workspaceName = $state('');
	const create = action(async () => session.opened(await signup({ name, email, password, workspaceName })));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await create.run();
		if (session.status === 'authenticated') await goto('/dashboard');
	}
</script>

<AuthLayout title="Create your account" intro="You get your own workspace. Invite your team from its settings." onsubmit={submit}>
	<TextField label="Your name" autocomplete="name" required bind:value={name} />
	<TextField label="E-mail" type="email" autocomplete="email" required bind:value={email} />
	<TextField label="Password" type="password" autocomplete="new-password" minlength={10} hint="At least 10 characters." required bind:value={password} />
	<TextField label="Workspace name" hint="Your company, team or project." required bind:value={workspaceName} />
	{#if create.error}
		<Notice>{create.error.code === 'FORBIDDEN' ? 'Sign-up is closed on this server: ask an administrator for an invitation.' : create.error.message}</Notice>
	{/if}
	<Button type="submit" size="lg" loading={create.pending}>Create account</Button>
	{#snippet footer()}<span>Already have an account? <a href="/login">Sign in</a></span>{/snippet}
</AuthLayout>
