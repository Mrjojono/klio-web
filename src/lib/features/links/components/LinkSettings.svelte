<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { MODE, MODES } from '#lib/features/security/verdict.ts';
	import { atLeast } from '#lib/features/workspace/roles.ts';
	import Button from '#lib/ui/Button.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { verifiedHostnames } from '#lib/features/domains/api.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { fromLocalInput, toLocalInput } from '#lib/utils/format.ts';
	import { updateLink } from '../api.ts';
	import { listFolders } from '../groups.ts';
	import type { Link, UpdateLinkInput } from '../types.ts';

	let { link, onsaved }: { link: Link; onsaved: (link: Link) => void } = $props();

	// Copie locale du formulaire, réinitialisée quand le lien change.
	const canProtect = $derived(atLeast(session.role, 'ADMIN'));
	const INHERIT = 'inherit';
	const modeOptions = [
		{ value: INHERIT, label: 'Workspace policy' },
		...MODES.map((m) => ({ value: m, label: MODE[m].label }))
	];

	// Domaine du lien : ceux vérifiés du workspace, plus le domaine actuel s'il ne l'est plus.
	const KLIO = '';
	const domains = resource(verifiedHostnames);
	const domainOptions = $derived([
		{ value: KLIO, label: "Klio's address" },
		...[...new Set([...(domains.data ?? []), ...(link.domain ? [link.domain] : [])])].map((d) => ({ value: d, label: d }))
	]);

	const folders = resource(listFolders);
	const NO_FOLDER = '';
	const folderOptions = $derived([{ value: NO_FOLDER, label: 'No folder' }, ...(folders.data ?? []).map((f) => ({ value: f.id, label: f.name }))]);

	let form = $state(initial());
	let saved = $state(false);
	$effect(() => {
		form = initial();
	});

	function initial() {
		return {
			targetUrl: link.targetUrl,
			title: link.title ?? '',
			expiresAt: toLocalInput(link.expiresAt),
			maxClicks: link.maxClicks?.toString() ?? '',
			password: '',
			removePassword: false,
			publicStats: link.publicStats,
			trackConversions: link.trackConversions,
			securityMode: (link.securityMode ?? INHERIT) as string,
			domain: link.domain ?? KLIO,
			folderId: link.folderId ?? NO_FOLDER
		};
	}

	const save = action(async () => {
		const body: UpdateLinkInput = {
			targetUrl: form.targetUrl,
			title: form.title.trim() || null,
			expiresAt: fromLocalInput(form.expiresAt),
			maxClicks: form.maxClicks ? Number(form.maxClicks) : null,
			publicStats: form.publicStats,
			trackConversions: form.trackConversions,
			...(form.domain !== (link.domain ?? KLIO) ? { domain: form.domain || null } : {}),
			...(form.folderId !== (link.folderId ?? NO_FOLDER) ? { folderId: form.folderId || null } : {}),
			...(canProtect && form.securityMode !== (link.securityMode ?? INHERIT)
				? { securityMode: form.securityMode === INHERIT ? null : (form.securityMode as NonNullable<Link['securityMode']>) }
				: {}),
			...(form.removePassword ? { password: null } : form.password ? { password: form.password } : {})
		};
		onsaved(await updateLink(link.code, body));
		saved = true;
		setTimeout(() => (saved = false), 2000);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		save.run();
	}
</script>

<form onsubmit={submit}>
	<fieldset disabled={!session.canEdit}>
	<div class="grid">
		<div class="wide"><TextField label="Destination URL" type="url" required bind:value={form.targetUrl} /></div>
		<TextField label="Title" hint="Shown in social previews." bind:value={form.title} />
		{#if !form.removePassword}
			<TextField
				label={link.hasPassword ? 'New password' : 'Password'}
				type="password"
				autocomplete="new-password"
				minlength={4}
				hint={link.hasPassword ? 'Leave empty to keep the current password.' : 'Visitors must enter it before the redirect.'}
				bind:value={form.password}
			/>
		{:else}
			<div></div>
		{/if}
		<TextField label="Expires" type="datetime-local" hint="Empty: never expires." bind:value={form.expiresAt} />
		<TextField label="Max clicks" type="number" min="1" hint="Human clicks only. Empty: no limit." bind:value={form.maxClicks} />
		{#if (folders.data?.length ?? 0) > 0}
			<div>
				<Select label="Folder" full options={folderOptions} bind:value={form.folderId} />
				<p class="hint"><a href="/links/folders">Manage folders</a></p>
			</div>
		{/if}
		{#if domainOptions.length > 1}
			<div>
				<Select label="Domain" full options={domainOptions} bind:value={form.domain} />
				<p class="hint">Changing it changes the short link: update anything already shared.</p>
			</div>
		{/if}
		{#if canProtect}
			<div>
				<Select label="Click protection" full options={modeOptions} bind:value={form.securityMode} />
				<p class="hint">
					{form.securityMode === INHERIT
						? 'Follows the protection policy of the workspace.'
						: MODE[form.securityMode as keyof typeof MODE].help}
				</p>
			</div>
		{/if}
	</div>
	<div class="checks">
		{#if link.hasPassword}
			<Checkbox label="Remove the password" bind:checked={form.removePassword} />
		{/if}
		<Checkbox label="Public statistics" hint="Anyone can see and verify the click counts." bind:checked={form.publicStats} />
		<Checkbox label="Track conversions" hint="Adds klio_id to the destination URL." bind:checked={form.trackConversions} />
	</div>
	</fieldset>
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if session.canEdit}
		<div><Button type="submit" loading={save.pending}>{saved ? 'Saved' : 'Save changes'}</Button></div>
	{:else}
		<p class="hint">Read-only: your role in this workspace is Viewer.</p>
	{/if}
</form>

<style>
	fieldset { display: contents; }
	form { display: flex; flex-direction: column; gap: 20px; }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; align-items: start; }
	.wide { grid-column: 1 / -1; }
	.hint { margin: 6px 0 0; font-size: 12px; color: var(--muted); }
	.checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px 20px; }
	@media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
