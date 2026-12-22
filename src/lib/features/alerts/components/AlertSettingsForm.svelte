<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { saveClickAlerts } from '../api.ts';
	import type { ClickAlertSettings } from '../types.ts';

	let { settings, editable, onsaved }: { settings: ClickAlertSettings; editable: boolean; onsaved: (s: ClickAlertSettings) => void } = $props();

	const initial = () => ({ ...settings, factor: String(settings.factor), minClicks: String(settings.minClicks) });
	let form = $state(initial());
	let saved = $state(false);
	$effect(() => {
		form = initial();
	});
	const save = action(() => saveClickAlerts({ ...form, factor: Number(form.factor), minClicks: Number(form.minClicks) }));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saved = false;
		const next = await save.run();
		if (!next) return;
		onsaved(next);
		saved = true;
	}
</script>

<form onsubmit={submit}>
	<Checkbox label="Watch for unusual clicks" hint="Compares the last 10 minutes of each link with its last 7 days." disabled={!editable} bind:checked={form.enabled} />
	<div class="grid">
		<TextField label="Times the usual traffic" type="number" min="2" max="1000" required disabled={!editable} bind:value={form.factor} />
		<TextField label="Minimum clicks in 10 minutes" type="number" min="10" max="1000000" required hint="Below this, never an alert." disabled={!editable} bind:value={form.minClicks} />
	</div>
	<Checkbox label="E-mail owners and admins" hint="Needs e-mail sending on the server." disabled={!editable} bind:checked={form.emailAdmins} />
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if editable}
		<div class="actions"><Button type="submit" loading={save.pending}>Save alerts</Button>{#if saved}<span class="muted">Saved.</span>{/if}</div>
	{:else}
		<p class="muted">Only admins change these settings.</p>
	{/if}
</form>

<style>
	form { display: flex; flex-direction: column; gap: 14px; }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
	.actions { display: flex; align-items: center; gap: 12px; }
	p { margin: 0; font-size: 13px; }
	@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
</style>
