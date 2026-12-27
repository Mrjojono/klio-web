<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { setupFirstAccount } from '../api.ts';
	import { session } from '../session.svelte.ts';
	import AuthLayout from './AuthLayout.svelte';

	/** Premier compte du serveur : super-admin, owner du workspace par défaut. */
	let { ondone }: { ondone: () => void } = $props();

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let adminKey = $state('');
	const create = action(async () => session.opened(await setupFirstAccount({ name, email, password, adminKey: adminKey || undefined })));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		await create.run();
		if (session.status === 'authenticated') ondone();
	}
</script>

<AuthLayout title="Set up Klio" intro="No account exists yet. Create the first one: it administers this server and owns the default workspace, which holds your existing links." onsubmit={submit}>
	<TextField label="Your name" autocomplete="name" required bind:value={name} />
	<TextField label="E-mail" type="email" autocomplete="email" required bind:value={email} />
	<TextField label="Password" type="password" autocomplete="new-password" minlength={10} hint="At least 10 characters, not a common word with digits added." required bind:value={password} />
	{#if session.setupNeedsAdminKey}
		<TextField label="Admin API key" type="password" hint="The ADMIN_API_KEY of this server proves you run it." required bind:value={adminKey} />
	{/if}
	{#if create.error}<Notice>{create.error.message}</Notice>{/if}
	<Button type="submit" size="lg" loading={create.pending}>Create account</Button>
</AuthLayout>
