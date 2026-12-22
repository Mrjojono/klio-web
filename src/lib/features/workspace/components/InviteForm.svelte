<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { invite } from '../api.ts';
	import { grantable, ROLES } from '../roles.ts';
	import type { Invitation, WorkspaceRole } from '../types.ts';

	let { oninvited }: { oninvited: (i: Invitation) => void } = $props();

	let email = $state('');
	let role = $state<string>('MEMBER');
	const send = action(() => invite(email, role as WorkspaceRole));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const created = await send.run();
		if (!created) return;
		email = '';
		oninvited(created);
	}
</script>

	<form class="form" onsubmit={submit}>
		<div class="grid">
			<TextField label="E-mail" type="email" required bind:value={email} />
			<Select label="Role" full options={grantable(session.role)} bind:value={role} />
		</div>
		<p class="muted">{ROLES[role as WorkspaceRole].help}</p>
		{#if send.error}<Notice>{send.error.message}</Notice>{/if}
		<div><Button type="submit" loading={send.pending}>Send invitation</Button></div>
	</form>

<style>
	.form { display: flex; flex-direction: column; gap: 12px; }
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; }
	p { margin: 0; font-size: 13px; }
	@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
</style>
