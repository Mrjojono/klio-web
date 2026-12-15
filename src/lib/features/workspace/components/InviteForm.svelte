<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { invite } from '../api.ts';
	import { grantable, ROLES } from '../roles.ts';
	import type { WorkspaceRole } from '../types.ts';
	import SecretOnce from './SecretOnce.svelte';

	let { oninvited }: { oninvited: () => void } = $props();

	let email = $state('');
	let role = $state<string>('MEMBER');
	let link = $state<string | null>(null);
	const send = action(() => invite(email, role as WorkspaceRole));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const created = await send.run();
		if (!created?.token) return;
		link = `${location.origin}/invite?token=${encodeURIComponent(created.token)}`;
		email = '';
		oninvited();
	}
</script>

{#if link}
	<SecretOnce title="Invitation link (valid 7 days)" value={link} ondone={() => (link = null)} />
{:else}
	<form class="form" onsubmit={submit}>
		<div class="grid">
			<TextField label="E-mail" type="email" required bind:value={email} />
			<Select label="Role" full options={grantable(session.role)} bind:value={role} />
		</div>
		<p class="muted">{ROLES[role as WorkspaceRole].help} Send them the link Klio gives you.</p>
		{#if send.error}<Notice>{send.error.message}</Notice>{/if}
		<div><Button type="submit" loading={send.pending}>Create invitation</Button></div>
	</form>
{/if}

<style>
	.form { display: flex; flex-direction: column; gap: 12px; }
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; }
	p { margin: 0; font-size: 13px; }
	@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
</style>
