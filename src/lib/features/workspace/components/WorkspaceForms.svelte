<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { createWorkspace, renameWorkspace } from '../api.ts';
	import { atLeast } from '../roles.ts';

	/** Renommer le workspace courant (ADMIN), en créer un autre. */
	let name = $state(session.workspace?.name ?? '');
	let newName = $state('');
	const rename = action(async () => {
		await renameWorkspace(name);
		await session.refresh();
	});
	const create = action(async () => session.switchTo((await createWorkspace(newName)).id));
</script>

{#if atLeast(session.role, 'ADMIN')}
	<Card title="This workspace">
		<form class="form" onsubmit={(e) => (e.preventDefault(), rename.run())}>
			<TextField label="Workspace name" required bind:value={name} hint="Slug: {session.workspace?.slug}" />
			{#if rename.error}<Notice>{rename.error.message}</Notice>{/if}
			<div><Button type="submit" variant="secondary" loading={rename.pending}>Rename</Button></div>
		</form>
	</Card>
{/if}

{#if session.method !== 'apiKey'}
	<Card title="New workspace">
		<form class="form" onsubmit={(e) => (e.preventDefault(), create.run())}>
			<TextField label="New workspace name" required bind:value={newName} hint="A separate space with its own links, members and keys. You become its owner." />
			{#if create.error}<Notice>{create.error.message}</Notice>{/if}
			<div><Button type="submit" loading={create.pending}>Create workspace</Button></div>
		</form>
	</Card>
{/if}

<style>
	.form { display: flex; flex-direction: column; gap: 12px; }
</style>
