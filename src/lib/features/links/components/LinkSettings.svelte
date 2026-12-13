<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { fromLocalInput, toLocalInput } from '#lib/utils/format.ts';
	import { updateLink } from '../api.ts';
	import type { Link, UpdateLinkInput } from '../types.ts';

	let { link, onsaved }: { link: Link; onsaved: (link: Link) => void } = $props();

	// Copie locale du formulaire, réinitialisée quand le lien change.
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
			trackConversions: link.trackConversions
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
	</div>
	<div class="checks">
		{#if link.hasPassword}
			<Checkbox label="Remove the password" bind:checked={form.removePassword} />
		{/if}
		<Checkbox label="Public statistics" hint="Anyone can see and verify the click counts." bind:checked={form.publicStats} />
		<Checkbox label="Track conversions" hint="Adds klio_id to the destination URL." bind:checked={form.trackConversions} />
	</div>
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	<div><Button type="submit" loading={save.pending}>{saved ? 'Saved' : 'Save changes'}</Button></div>
</form>

<style>
	form { display: flex; flex-direction: column; gap: 20px; }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; align-items: start; }
	.wide { grid-column: 1 / -1; }
	.checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px 20px; }
	@media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
