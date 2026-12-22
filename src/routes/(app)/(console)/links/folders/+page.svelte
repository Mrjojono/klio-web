<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { createFolder, deleteFolder, listFolders, renameFolder, type Folder } from '#lib/features/links/groups.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const folders = resource(listFolders);
	let name = $state('');
	let editing = $state<{ id: string; name: string } | null>(null);

	const create = action(async () => {
		await createFolder(name);
		name = '';
		folders.reload();
	});
	const rename = action(async () => {
		if (!editing) return;
		await renameFolder(editing.id, editing.name);
		editing = null;
		folders.reload();
	});
	const remove = action(async (f: Folder) => {
		if (!confirm(`Delete the folder “${f.name}”? Its ${f.linkCount ?? 0} links are kept, just not in a folder anymore.`)) return;
		await deleteFolder(f.id);
		folders.reload();
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (name.trim()) create.run();
	}
	function submitRename(e: SubmitEvent) {
		e.preventDefault();
		if (editing?.name.trim()) rename.run();
	}
</script>

<nav class="crumbs muted"><a href="/links">Links</a> / Folders</nav>
<PageHeader title="Folders" subtitle="Sort your links. A link is in one folder at most; deleting a folder keeps its links." />

{#if session.canEdit}
<Card>
	<form class="new" onsubmit={submit}>
		<TextField label="New folder" placeholder="e.g. Spring sale" maxlength={100} bind:value={name} />
		<Button type="submit" loading={create.pending} disabled={!name.trim()}>Create folder</Button>
	</form>
	{#if create.error}<Notice>{create.error.message}</Notice>{/if}
</Card>
{/if}

{#if folders.error}<Notice title="Could not load folders">{folders.error.message}</Notice>{/if}
{#if rename.error}<Notice>{rename.error.message}</Notice>{/if}
{#if remove.error}<Notice>{remove.error.message}</Notice>{/if}

<Card padded={false}>
	{#if folders.data?.length}
		<table class="table">
			<thead><tr><th>Folder</th><th class="num">Links</th><th></th></tr></thead>
			<tbody>
				{#each folders.data as f (f.id)}
					<tr>
						<td>
							{#if editing?.id === f.id}
								<form class="rename" onsubmit={submitRename}>
									<TextField label="Name" hideLabel maxlength={100} bind:value={editing.name} />
									<Button type="submit" size="sm" loading={rename.pending}>Save</Button>
									<Button variant="ghost" size="sm" onclick={() => (editing = null)}>Cancel</Button>
								</form>
							{:else}
								<a href="/links?folderId={f.id}">{f.name}</a>
							{/if}
						</td>
						<td class="num">{formatInt(f.linkCount ?? 0)}</td>
						<td class="actions">
							{#if session.canEdit && editing?.id !== f.id}
								<Button variant="ghost" size="sm" onclick={() => (editing = { id: f.id, name: f.name })}>Rename</Button>
								<Button variant="ghost" size="sm" onclick={() => remove.run(f)}>Delete</Button>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else if folders.data}
		<Empty title="No folders yet">{session.canEdit ? 'Create one above, then pick it when you create or edit a link.' : 'Members of this workspace can create them.'}</Empty>
	{/if}
</Card>

<style>
	.crumbs { font-size: 13px; }
	.new { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
	.new > :global(:first-child) { flex: 1 1 260px; }
	.rename { display: flex; align-items: center; gap: 8px; }
	.actions { text-align: right; white-space: nowrap; }
	a { color: var(--ink); }
</style>
