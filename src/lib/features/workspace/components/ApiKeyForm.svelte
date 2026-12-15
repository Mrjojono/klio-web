<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { createApiKey } from '../api.ts';
	import { grantable, ROLES } from '../roles.ts';
	import type { WorkspaceRole } from '../types.ts';
	import SecretOnce from './SecretOnce.svelte';

	let { oncreated }: { oncreated: () => void } = $props();

	let name = $state('');
	let role = $state<string>('MEMBER');
	let expires = $state('');
	let key = $state<string | null>(null);
	const create = action(() =>
		createApiKey({ name, role: role as WorkspaceRole, expiresAt: expires ? new Date(expires).toISOString() : null })
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const created = await create.run();
		if (!created?.key) return;
		key = created.key;
		name = '';
		expires = '';
		oncreated();
	}
</script>

{#if key}
	<SecretOnce title="Your new API key" value={key} ondone={() => (key = null)} />
{:else}
	<form class="form" onsubmit={submit}>
		<div class="grid">
			<TextField label="Name" hint="What uses it: CI, mail gateway, dashboard…" required bind:value={name} />
			<Select label="Role" full options={grantable(session.role)} bind:value={role} />
			<TextField label="Expires" type="date" hint="Optional." bind:value={expires} />
		</div>
		<p class="muted">{ROLES[role as WorkspaceRole].help} Send it as <span class="mono">Authorization: Bearer &lt;key&gt;</span>.</p>
		{#if create.error}<Notice>{create.error.message}</Notice>{/if}
		<div><Button type="submit" loading={create.pending}>Create key</Button></div>
	</form>
{/if}

<style>
	.form { display: flex; flex-direction: column; gap: 12px; }
	.grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; }
	p { margin: 0; font-size: 13px; }
	@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
